import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import { cache } from "react";
import { auth } from "@/auth";
import { db } from "@/lib/db/prisma";
import { formatDate, calculateReadingTime, getSafeAvatarUrl, cn, getBaseUrl } from "@/lib/utils";
import { ArticleActions } from "@/components/article/ArticleActions";
import { CommentSection } from "@/components/article/CommentSection";
import { ArticleCard } from "@/components/article/ArticleCard";
import { ArticleAdminControls } from "@/components/article/ArticleAdminControls";
import { Clock, Calendar, ArrowLeft } from "lucide-react";
import { compileMDX } from "next-mdx-remote/rsc";
import { mdxComponents } from "@/components/mdx/MdxComponents";

export const dynamic = "force-dynamic";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

const getArticle = cache(async (slug: string) => {
  return await db.post.findUnique({
    where: { slug },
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
      likes: {
        select: {
          userId: true,
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              profile: {
                select: {
                  displayName: true,
                  username: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
      },
      bookmarks: {
        select: {
          userId: true,
        },
      },
      comments: {
        where: {
          status: "APPROVED",
          parentId: null,
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          likes: {
            select: {
              userId: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  profile: {
                    select: {
                      displayName: true,
                      username: true,
                      avatarUrl: true,
                    },
                  },
                },
              },
            },
          },
          replies: {
            where: {
              status: "APPROVED",
            },
            orderBy: {
              createdAt: "asc",
            },
            include: {
              likes: {
                select: {
                  userId: true,
                  user: {
                    select: {
                      id: true,
                      name: true,
                      image: true,
                      profile: {
                        select: {
                          displayName: true,
                          username: true,
                          avatarUrl: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
});

async function getRelatedPosts(section: string, currentPostId: string) {
  return await db.post.findMany({
    where: {
      section,
      status: "PUBLISHED",
      id: { not: currentPostId },
    },
    take: 3,
    orderBy: { publishedAt: "desc" },
    include: {
      author: { include: { profile: true } },
      tags: { include: { tag: true } },
    },
  });
}

async function renderArticleContent(content: string, isCreative: boolean, isQuote: boolean = false) {
  if (!content) return null;

  const containerClass = isQuote
    ? "max-w-3xl mx-auto space-y-6 text-xl sm:text-2xl leading-relaxed font-serif-editorial italic text-center py-8 px-4 whitespace-pre-line"
    : isCreative
    ? "max-w-2xl mx-auto space-y-6 text-lg leading-relaxed font-serif-editorial whitespace-pre-line py-4"
    : "prose prose-slate dark:prose-invert prose-editorial mx-auto max-w-3xl";

  const isHtml =
    /^\s*<[a-z][\s\S]*>/i.test(content) ||
    /<\/(p|h[1-6]|ul|ol|li|blockquote|div|pre|table|figure|section)>/i.test(content) ||
    /<(p|h[1-6]|ul|ol|li|blockquote|div|pre|img|table|figure|br)\b[^>]*>/i.test(content);

  if (isHtml) {
    return (
      <div
        className={containerClass}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  try {
    const { content: compiledContent } = await compileMDX({
      source: content,
      components: mdxComponents,
    });

    return <div className={containerClass}>{compiledContent}</div>;
  } catch (err) {
    console.warn("MDX compilation fallback triggered:", err);
    return (
      <div className={containerClass}>
        <div className="whitespace-pre-wrap leading-relaxed">{content}</div>
      </div>
    );
  }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const post = await getArticle(slug);

    if (!post) return { title: "Article Not Found | ThePathak.tech" };

    const baseUrl = getBaseUrl();
    const isQuote = post.contentType === "QUOTE";
    const rawTitle = post.seoTitle || (isQuote ? `“${post.title}”` : post.title);

    let plainContent = "";
    if (post.content) {
      plainContent = post.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
    }
    const description =
      post.seoDescription ||
      post.excerpt ||
      post.subtitle ||
      (plainContent ? `${plainContent}...` : "") ||
      "An editorial publication on ThePathak.tech";

    const authorName = post.author?.profile?.displayName || post.author?.name || "The Pathak";

    let publishedTime: string | undefined = undefined;
    if (post.publishedAt instanceof Date && !isNaN(post.publishedAt.getTime())) {
      publishedTime = post.publishedAt.toISOString();
    }

    const emblemUrl = `${baseUrl}/emblem.png`;
    const canonicalUrl = `${baseUrl}/article/${slug}`;

    return {
      title: rawTitle,
      description,
      authors: [{ name: authorName }],
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: post.title,
        description,
        url: canonicalUrl,
        siteName: "ThePathak.tech",
        locale: "en_US",
        type: "article",
        publishedTime,
        authors: [authorName],
        images: [
          {
            url: emblemUrl,
            secureUrl: emblemUrl,
            width: 512,
            height: 512,
            type: "image/png",
            alt: "ThePathak.tech Logo",
          },
        ],
      },
      twitter: {
        card: "summary",
        title: post.title,
        description,
        images: [emblemUrl],
      },
    };
  } catch (err) {
    return { title: "Article | ThePathak.tech" };
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [post, session] = await Promise.all([getArticle(slug), auth()]);

  if (!post || post.status !== "PUBLISHED") {
    notFound();
  }

  const relatedPosts = await getRelatedPosts(post.section, post.id);

  const currentUserId = session?.user?.id;
  const currentUserEmail = session?.user?.email?.toLowerCase();
  const isCurrentAdmin =
    (session?.user as any)?.role === "ADMIN" ||
    currentUserEmail === "prasoon7pathak@gmail.com";

  const formatCommentLikedUsers = (likesList: any[]) =>
    (likesList || []).map((l: any) => ({
      id: l.user?.id || l.userId,
      name: l.user?.profile?.displayName || l.user?.name || "Reader",
      username: l.user?.profile?.username || (l.user?.name ? l.user.name.toLowerCase().replace(/\s+/g, "_") : "reader"),
      avatarUrl: l.user?.profile?.avatarUrl || l.user?.image,
    }));

  const formattedComments = (post.comments || []).map((c: any) => ({
    ...c,
    isLiked: Boolean(currentUserId && c.likes?.some((l: any) => l.userId === currentUserId)),
    likesCount: c.likes?.length || 0,
    likedUsers: formatCommentLikedUsers(c.likes),
    replies: (c.replies || []).map((r: any) => ({
      ...r,
      isLiked: Boolean(currentUserId && r.likes?.some((l: any) => l.userId === currentUserId)),
      likesCount: r.likes?.length || 0,
      likedUsers: formatCommentLikedUsers(r.likes),
    })),
  }));

  const totalCommentsCount = formattedComments.reduce(
    (acc: number, c: any) => acc + 1 + (c.replies?.length || 0),
    0
  );

  const likedUsers = (post.likes || []).map((l: any) => ({
    id: l.user?.id,
    name: l.user?.profile?.displayName || l.user?.name || "Reader",
    username: l.user?.profile?.username || (l.user?.name ? l.user.name.toLowerCase().replace(/\s+/g, "_") : "reader"),
    avatarUrl: l.user?.profile?.avatarUrl || l.user?.image,
  }));

  const initialLiked = Boolean(currentUserId && post.likes?.some((l: any) => l.userId === currentUserId));
  const initialBookmarked = Boolean(currentUserId && post.bookmarks?.some((b: any) => b.userId === currentUserId));

  const authorName = post.author?.profile?.displayName || post.author?.name || "The Pathak";
  const authorBio = post.author?.profile?.bio || "Lead Software Architect, Writer & Thinker";
  const authorAvatar = post.author?.profile?.avatarUrl;
  const isCreative = post.section === "creative";
  const isQuote = post.contentType?.toUpperCase() === "QUOTE";
  const isHindi = post.tags?.some((t: any) => t.tag?.slug === "hindi" || t.slug === "hindi");
  const contentElement = await renderArticleContent(post.content, isCreative, isQuote);

  return (
    <main className="min-h-screen pt-6 sm:pt-10 pb-24">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        {/* Top Spatial Breadcrumb & Admin Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/${post.section}`}
            className="inline-flex items-center space-x-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors py-2 px-4 rounded-full spatial-panel"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="capitalize">Back to {post.section}</span>
          </Link>

          <ArticleAdminControls
            postId={post.id}
            postTitle={post.title}
            section={post.section}
          />
        </div>

        {/* Spatial Reading Plane */}
        <article className="spatial-panel rounded-3xl p-6 sm:p-10 lg:p-14 space-y-10">
          {/* Article Masthead Header */}
          <header className="space-y-6 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full spatial-inset text-xs font-medium text-muted-foreground">
              <span className="capitalize text-blue-600 dark:text-blue-400 font-semibold">{post.section}</span>
              <span>•</span>
              <span className="capitalize">{post.contentType?.toLowerCase().replace(/_/g, " ")}</span>
            </div>

            {isQuote ? (
              <div className="py-6 px-2 sm:px-6 text-center space-y-5">
                <blockquote
                  className={cn(
                    "text-2xl sm:text-4xl lg:text-5xl font-serif-editorial font-normal text-foreground leading-relaxed",
                    isHindi && "font-devanagari text-3xl sm:text-4xl"
                  )}
                >
                  &ldquo;{post.title}&rdquo;
                </blockquote>
                {post.subtitle && (
                  <cite className="block text-base sm:text-lg text-muted-foreground font-serif italic">
                    — {post.subtitle}
                  </cite>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <h1
                  className={cn(
                    isCreative && isHindi
                      ? "font-devanagari text-3xl sm:text-5xl font-semibold text-foreground leading-snug"
                      : "font-serif-editorial text-3xl sm:text-5xl lg:text-6xl font-semibold text-foreground tracking-tight leading-[1.1]"
                  )}
                >
                  {post.title}
                </h1>

                {post.subtitle && (
                  <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto font-normal">
                    {post.subtitle}
                  </p>
                )}
              </div>
            )}

            {/* Metadata Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-4 border-t border-border text-xs sm:text-sm text-muted-foreground">
              <Link
                href={`/${post.author?.profile?.username || "pathak"}`}
                className="flex items-center space-x-2 text-foreground font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <div className="relative w-7 h-7 rounded-full overflow-hidden bg-muted shrink-0 border border-border">
                  <Image
                    src={getSafeAvatarUrl(authorAvatar, post.author?.profile?.username || "pathak")}
                    alt={authorName}
                    fill
                    className="object-cover"
                  />
                </div>
                <span>{authorName}</span>
              </Link>
              <span className="opacity-40">•</span>
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDate(post.publishedAt)}</span>
              </div>
              <span className="opacity-40">•</span>
              <div className="flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{post.readingTime || calculateReadingTime(post.content)} min read</span>
              </div>
            </div>
          </header>

          {/* Featured Cover Image */}
          {post.coverImageUrl && (
            <div className="w-full flex justify-center">
              <div className="relative w-full max-w-3xl rounded-2xl overflow-hidden border border-border shadow-md bg-secondary/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverImageUrl}
                  alt={post.coverImageAlt || post.title}
                  className="w-full h-auto max-h-[480px] object-cover mx-auto"
                  loading="eager"
                />
              </div>
            </div>
          )}

          {/* Article Prose Body */}
          <div className="max-w-3xl mx-auto text-foreground">
            {contentElement}
          </div>

          {/* Topics & Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-6 border-t border-border max-w-3xl mx-auto text-xs">
              <span className="font-medium text-muted-foreground mr-1">Topics:</span>
              {post.tags.map(({ tag }: any) => (
                <Link
                  key={tag.id}
                  href={`/search?q=${tag.slug}`}
                  className="px-3 py-1 text-xs font-mono rounded-full spatial-inset text-foreground hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {/* Author Card */}
          <div className="p-6 sm:p-7 spatial-inset rounded-2xl max-w-3xl mx-auto flex items-start space-x-4">
            <Link
              href={`/${post.author?.profile?.username || "pathak"}`}
              className="relative w-12 h-12 rounded-full overflow-hidden bg-muted shrink-0 border border-border"
            >
              <Image
                src={getSafeAvatarUrl(authorAvatar, post.author?.profile?.username || "pathak")}
                alt={authorName}
                fill
                className="object-cover"
              />
            </Link>
            <div className="space-y-1">
              <Link
                href={`/${post.author?.profile?.username || "pathak"}`}
                className="font-serif-editorial text-xl font-semibold text-foreground hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {authorName}
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {authorBio}
              </p>
            </div>
          </div>

          {/* Comments Section */}
          <div className="max-w-3xl mx-auto">
            <CommentSection
              postId={post.id}
              comments={formattedComments}
              isLoggedIn={Boolean(session?.user)}
              currentUserId={currentUserId}
              isAdmin={isCurrentAdmin}
            />
          </div>
        </article>

        {/* Related Dispatches */}
        {relatedPosts.length > 0 && (
          <section className="pt-6 space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-serif-editorial text-2xl font-semibold text-foreground">
                Related Dispatches
              </h3>
              <Link
                href={`/${post.section}`}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline capitalize"
              >
                View all {post.section}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedPosts.map((related: any) => (
                <ArticleCard key={related.id} post={related} variant="compact" />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Floating Spatial Action Dock */}
      <div className="sticky bottom-5 z-30 flex justify-center px-4 mt-8 pointer-events-none">
        <div className="pointer-events-auto">
          <ArticleActions
            postId={post.id}
            initialLiked={initialLiked}
            initialLikeCount={post.likes?.length || 0}
            initialBookmarked={initialBookmarked}
            initialBookmarkCount={post.bookmarks?.length || 0}
            commentCount={totalCommentsCount}
            likedUsers={likedUsers}
            slug={post.slug}
            title={post.title}
            isLoggedIn={Boolean(session?.user)}
            isAdmin={isCurrentAdmin}
            section={post.section}
          />
        </div>
      </div>
    </main>
  );
}
