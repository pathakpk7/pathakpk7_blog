import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db/prisma";
import { ArticleCard } from "@/components/article/ArticleCard";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import { Calendar, ArrowLeft, Settings, ExternalLink } from "lucide-react";
import { formatDate, getSafeAvatarUrl, getBaseUrl, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface SectionPageProps {
  params: Promise<{ section: string }>;
  searchParams?: Promise<{ type?: string }>;
}

const VALID_SECTIONS: Record<string, { title: string; subtitle: string }> = {
  technology: {
    title: "Technology & AI",
    subtitle: "Analysis, explainers, autonomous agent systems, dev tools, and cybersecurity.",
  },
  science: {
    title: "Science & Space",
    subtitle: "Astrophysics, orbital space missions, quantum physics, and major discoveries.",
  },
  coding: {
    title: "Coding & Architecture",
    subtitle: "Tutorials, React 19, Next.js App Router, LeetCode, and developer roadmaps.",
  },
  ideas: {
    title: "Ideas & Essays",
    subtitle: "Observations on deep work, focus, discipline, and developer life.",
  },
  creative: {
    title: "Creative & Poems",
    subtitle: "Original poetry, Hindi Shayari, memorable quotes, microfiction, and short prose.",
  },
  notes: {
    title: "Notes & Musings",
    subtitle: "Short-form observations, quick tools, micro-tips, and technical thoughts.",
  },
};

export async function generateMetadata({ params }: SectionPageProps) {
  const { section } = await params;
  const normalizedSection = section.toLowerCase();
  const baseUrl = getBaseUrl();

  const config = VALID_SECTIONS[normalizedSection];

  if (config) {
    const title = `${config.title} | ThePathak.tech`;
    const description = config.subtitle;
    const url = `${baseUrl}/${normalizedSection}`;

    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        title,
        description,
        url,
        siteName: "ThePathak.tech",
        type: "website",
        images: [
          {
            url: `${baseUrl}/opengraph-image`,
            width: 1200,
            height: 630,
            alt: config.title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [`${baseUrl}/opengraph-image`],
      },
    };
  }

  try {
    const profile = await db.profile.findFirst({
      where: {
        username: {
          equals: section.toLowerCase(),
          mode: "insensitive",
        },
      },
    });

    if (profile) {
      const title = `${profile.displayName} (@${profile.username}) | ThePathak.tech`;
      const description = profile.bio || `Profile and publications by ${profile.displayName} on ThePathak.tech`;
      const url = `${baseUrl}/${profile.username}`;
      const avatar = profile.avatarUrl || `${baseUrl}/emblem.png`;

      return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
          title,
          description,
          url,
          siteName: "ThePathak.tech",
          type: "profile",
          images: [
            {
              url: avatar.startsWith("http") ? avatar : `${baseUrl}${avatar.startsWith("/") ? "" : "/"}${avatar}`,
              width: 512,
              height: 512,
              alt: profile.displayName,
            },
          ],
        },
        twitter: {
          card: "summary",
          title,
          description,
          images: [avatar.startsWith("http") ? avatar : `${baseUrl}${avatar.startsWith("/") ? "" : "/"}${avatar}`],
        },
      };
    }
  } catch (err) {
    // Ignore metadata lookup error
  }

  return { title: "Page Not Found | ThePathak.tech" };
}

export default async function SectionOrProfilePage({ params, searchParams }: SectionPageProps) {
  const { section } = await params;
  const normalizedSection = section.toLowerCase();
  const resolvedSearchParams = await searchParams;
  const rawTypeFilter = resolvedSearchParams?.type?.trim().toUpperCase();
  const typeFilter = rawTypeFilter === "ALL" || !rawTypeFilter ? undefined : rawTypeFilter;
  const sectionConfig = VALID_SECTIONS[normalizedSection];

  if (sectionConfig && normalizedSection !== "creative" && typeFilter === "QUOTE") {
    redirect("/creative?type=quote");
  }

  if (sectionConfig) {
    const isCreative = normalizedSection === "creative";

    const SECTION_ALIAS_MAP: Record<string, string[]> = {
      technology: ["technology", "tech", "technology & ai", "technology-ai", "ai"],
      science: ["science", "space", "science & space", "science-space", "astrophysics"],
      coding: ["coding", "code", "architecture", "coding & architecture", "coding-architecture", "coding & walkthroughs"],
      ideas: ["ideas", "essays", "essay", "ideas & essays", "ideas-essays"],
      creative: ["creative", "poems", "poem", "poetry", "creative & poems", "creative-poems", "shayari", "quotes"],
      notes: ["notes", "musings", "notes & musings", "notes-musings"],
    };

    const aliases = SECTION_ALIAS_MAP[normalizedSection] || [normalizedSection];
    const sectionMatchFilters = [
      { section: { equals: normalizedSection, mode: "insensitive" as const } },
      { section: { contains: normalizedSection, mode: "insensitive" as const } },
      { category: { slug: { equals: normalizedSection, mode: "insensitive" as const } } },
      { category: { name: { contains: normalizedSection, mode: "insensitive" as const } } },
      ...aliases.map((a) => ({ section: { equals: a, mode: "insensitive" as const } })),
      ...aliases.map((a) => ({ section: { contains: a, mode: "insensitive" as const } })),
      ...aliases.map((a) => ({ category: { slug: { equals: a, mode: "insensitive" as const } } })),
    ];

    const whereClause: any = {
      OR: sectionMatchFilters,
      status: "PUBLISHED",
    };
    if (typeFilter) {
      whereClause.contentType = {
        equals: typeFilter,
        mode: "insensitive",
      };
    }

    const [posts, allSectionPosts] = await Promise.all([
      db.post.findMany({
        where: whereClause,
        orderBy: { publishedAt: "desc" },
        include: {
          author: {
            include: {
              profile: true,
            },
          },
          tags: {
            include: {
              tag: true,
            },
          },
        },
      }),
      db.post.findMany({
        where: {
          OR: sectionMatchFilters,
          status: "PUBLISHED",
        },
        select: {
          contentType: true,
        },
      }),
    ]);

    const allSectionPostTypes = Array.from(
      new Set(allSectionPosts.map((p) => p.contentType).filter(Boolean))
    );

    const defaultTypes = isCreative
      ? ["POEM", "SHAYARI", "QUOTE", "MICROFICTION", "SHORT_STORY", "SHORT_PROSE"]
      : section === "ideas"
      ? ["ESSAY", "ARTICLE"]
      : section === "notes"
      ? ["NOTE", "ARTICLE"]
      : ["ARTICLE", "TUTORIAL", "GUIDE"];

    const combinedTypes = Array.from(new Set([...allSectionPostTypes, ...defaultTypes]))
      .filter((t) => isCreative || t !== "QUOTE");
    const availableTypes = ["ALL", ...combinedTypes];

    const sectionThemeMap: Record<string, { badge: string; tabActive: string }> = {
      technology: {
        badge: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
        tabActive: "bg-blue-600 text-white font-medium shadow-xs",
      },
      science: {
        badge: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
        tabActive: "bg-indigo-600 text-white font-medium shadow-xs",
      },
      coding: {
        badge: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        tabActive: "bg-emerald-600 text-white font-medium shadow-xs",
      },
      ideas: {
        badge: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
        tabActive: "bg-amber-600 text-white font-medium shadow-xs",
      },
      creative: {
        badge: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
        tabActive: "bg-orange-600 text-white font-medium shadow-xs",
      },
      notes: {
        badge: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
        tabActive: "bg-cyan-600 text-white font-medium shadow-xs",
      },
    };
    const currentTheme = sectionThemeMap[section.toLowerCase()] || sectionThemeMap.technology;

    return (
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-16 space-y-10 min-h-screen">
        {/* Spatial Section Masthead */}
        <header className="spatial-panel rounded-3xl p-6 sm:p-10 space-y-4">
          <div className="flex items-center space-x-2.5">
            <span className={cn("px-3 py-1 text-[11px] font-mono font-medium rounded-full border", currentTheme.badge)}>
              {section.toUpperCase()}
            </span>
            <span className="text-xs text-muted-foreground">Archive</span>
          </div>
          <h1 className="font-serif-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-foreground">
            {sectionConfig.title}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {sectionConfig.subtitle}
          </p>

          {/* Spatial Pill Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-3">
            {availableTypes.map((t) => {
              const isActive = (!typeFilter && t === "ALL") || typeFilter === t;
              return (
                <Link
                  key={t}
                  href={t === "ALL" ? `/${normalizedSection}` : `/${normalizedSection}?type=${t.toLowerCase()}`}
                  prefetch={true}
                  className={cn(
                    "px-3.5 py-1.5 text-xs rounded-full transition-all",
                    isActive
                      ? currentTheme.tabActive
                      : "spatial-inset text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t === "ALL" ? "All Dispatches" : t.replace(/_/g, " ").toLowerCase()}
                </Link>
              );
            })}
          </div>
        </header>

        {/* Publications Grid */}
        {posts.length === 0 ? (
          <div className="py-24 text-center space-y-3 spatial-panel rounded-3xl">
            <p className="text-base font-medium text-foreground">
              {typeFilter ? `No publications under ${typeFilter.toLowerCase()} in this section.` : "No publications found in this section yet."}
            </p>
            <p className="text-xs text-muted-foreground">
              {typeFilter ? (
                <Link href={`/${normalizedSection}`} prefetch={true} className="text-blue-600 dark:text-blue-400 hover:underline">
                  View all {sectionConfig.title} dispatches
                </Link>
              ) : (
                "New publications are in editorial review."
              )}
            </p>
          </div>
        ) : (
          <div className={isCreative ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "grid grid-cols-1 md:grid-cols-3 gap-6"}>
            {posts.map((post) => (
              <ArticleCard
                key={post.id}
                post={post as any}
                variant={post.contentType === "QUOTE" ? "quote" : isCreative ? "creative" : "standard"}
              />
            ))}
          </div>
        )}
      </main>
    );
  }

  // Profile View
  const session = await auth();
  const currentUserId = session?.user?.id;
  const currentUserEmail = session?.user?.email?.toLowerCase();
  const currentUsername = (session?.user as any)?.username;
  const isCurrentAdmin = (session?.user as any)?.role === "ADMIN" || currentUserEmail === "prasoon7pathak@gmail.com";

  let profile: any = null;
  let userPosts: any[] = [];
  let likedPosts: any[] = [];
  let bookmarkedPosts: any[] = [];
  let userComments: any[] = [];

  try {
    profile = await db.profile.findFirst({
      where: {
        username: {
          equals: section.toLowerCase(),
          mode: "insensitive",
        },
      },
      include: {
        user: {
          include: {
            posts: {
              where: { status: "PUBLISHED" },
              orderBy: { publishedAt: "desc" },
              include: {
                author: { include: { profile: true } },
                tags: { include: { tag: true } },
              },
            },
            likes: {
              orderBy: { createdAt: "desc" },
              include: {
                post: {
                  include: {
                    author: { include: { profile: true } },
                    tags: { include: { tag: true } },
                  },
                },
              },
            },
            bookmarks: {
              orderBy: { createdAt: "desc" },
              include: {
                post: {
                  include: {
                    author: { include: { profile: true } },
                    tags: { include: { tag: true } },
                  },
                },
              },
            },
            comments: {
              orderBy: { createdAt: "desc" },
              include: {
                post: {
                  select: {
                    id: true,
                    title: true,
                    slug: true,
                    section: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (profile) {
      const isViewerOwner =
        currentUserId === profile.userId ||
        currentUserEmail === profile.user?.email?.toLowerCase() ||
        currentUsername === profile.username ||
        isCurrentAdmin;

      userPosts = profile.user?.posts || [];
      likedPosts = (profile.user?.likes || [])
        .map((l: any) => l.post)
        .filter((p: any) => p && p.status === "PUBLISHED");

      if (isViewerOwner) {
        bookmarkedPosts = (profile.user?.bookmarks || [])
          .map((b: any) => b.post)
          .filter((p: any) => p && p.status === "PUBLISHED");
      } else {
        bookmarkedPosts = [];
      }

      userComments = (profile.user?.comments || []).filter((c: any) => {
        if (!c || !c.post) return false;
        if (isViewerOwner) return true;
        return c.status === "APPROVED" && c.post.status === "PUBLISHED";
      });
    }
  } catch (err) {
    console.warn("Profile lookup fallback:", err);
  }

  if (!profile) {
    notFound();
  }

  const avatarUrl = getSafeAvatarUrl(profile.avatarUrl, profile.username);
  const isAdmin = profile.user?.role === "ADMIN" || profile.user?.email === "prasoon7pathak@gmail.com";
  const hasPublishedPosts = userPosts.length > 0;
  const isOwnProfile =
    currentUserId === profile.userId ||
    currentUserEmail === profile.user?.email?.toLowerCase() ||
    currentUsername === profile.username;
  const isViewerOwner = isOwnProfile || isCurrentAdmin;

  return (
    <main className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-16 space-y-8 min-h-screen">
      <div>
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full spatial-panel text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
      </div>

      {/* Spatial User Profile Header */}
      <section className="spatial-panel rounded-3xl p-6 sm:p-9 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-muted border border-border shrink-0 shadow-sm">
              <Image
                src={avatarUrl}
                alt={profile.displayName}
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-foreground">
                  {profile.displayName}
                </h1>
                {isAdmin && (
                  <span className="px-2.5 py-0.5 rounded-full spatial-inset text-[10px] font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    Author
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-mono">
                @{profile.username}
              </p>
              <div className="flex items-center space-x-1 text-xs text-muted-foreground pt-1">
                <Calendar className="w-3 h-3" />
                <span>Joined {formatDate(profile.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isOwnProfile && (
              <Link
                href="/settings"
                className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-medium text-foreground spatial-inset hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Edit Settings</span>
              </Link>
            )}

            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-medium text-foreground spatial-inset hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
              >
                <span>Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="text-sm text-muted-foreground leading-relaxed pt-2">
            {profile.bio}
          </p>
        )}

        {/* Metrics */}
        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-foreground">
          {(isAdmin || hasPublishedPosts) && (
            <div className="px-3.5 py-1.5 rounded-full spatial-inset">
              <span className="font-semibold text-foreground mr-1">{userPosts.length}</span>
              <span>Dispatches</span>
            </div>
          )}
          <div className="px-3.5 py-1.5 rounded-full spatial-inset">
            <span className="font-semibold text-foreground mr-1">{likedPosts.length}</span>
            <span>Appreciations</span>
          </div>
          {isViewerOwner && (
            <div className="px-3.5 py-1.5 rounded-full spatial-inset">
              <span className="font-semibold text-foreground mr-1">{bookmarkedPosts.length}</span>
              <span>Saved</span>
            </div>
          )}
          <div className="px-3.5 py-1.5 rounded-full spatial-inset">
            <span className="font-semibold text-foreground mr-1">{userComments.length}</span>
            <span>Notes</span>
          </div>
        </div>
      </section>

      {/* Activity History Tabs */}
      <ProfileTabs
        displayName={profile.displayName}
        username={profile.username}
        isAdmin={isAdmin}
        canViewBookmarks={isViewerOwner}
        publishedPosts={userPosts}
        likedPosts={likedPosts}
        bookmarkedPosts={bookmarkedPosts}
        comments={userComments}
      />
    </main>
  );
}
