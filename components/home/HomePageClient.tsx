"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArticleCard } from "@/components/article/ArticleCard";
import { ArrowRight, ArrowUpRight } from "lucide-react";

interface HomePageClientProps {
  featuredPosts: any[];
  techPosts: any[];
  sciencePosts: any[];
  codingPosts: any[];
  creativePosts: any[];
  notesPosts: any[];
}

const ease = [0.22, 1, 0.36, 1] as const;

export function HomePageClient({
  featuredPosts,
  techPosts,
  sciencePosts,
  codingPosts,
  creativePosts,
  notesPosts,
}: HomePageClientProps) {
  return (
    <div className="space-y-20 sm:space-y-24 pb-16 pt-6 sm:pt-10 relative">
      {/* Spatial Editorial Hero Plane */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="spatial-panel rounded-3xl p-7 sm:p-12 lg:p-14 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 lg:gap-12">
            <div className="max-w-2xl space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease }}
                className="flex flex-wrap items-center gap-2.5 text-xs tracking-wide text-muted-foreground"
              >
                <span>Independent Technical & Cultural Review</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease }}
                className="font-serif-editorial text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-foreground leading-[1.06]"
              >
                Interpretation <br />
                <span className="font-normal text-muted-foreground">over repetition</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12, ease }}
                className="text-base sm:text-xl text-muted-foreground max-w-2xl font-normal leading-relaxed"
              >
                Rigorous synthesis across software architecture, autonomous systems, astrophysics, personal essays, and poetry. No automated noise. Only deliberate craft.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18, ease }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <Link
                  href="/technology"
                  className="group inline-flex items-center space-x-2 px-5 py-2.5 bg-primary hover:bg-blue-500 text-primary-foreground text-xs sm:text-sm font-medium rounded-full shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <span>Read recent dispatches</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center space-x-1.5 px-5 py-2.5 text-xs sm:text-sm font-medium text-foreground spatial-inset hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
                >
                  <span>Editorial manifesto</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease }}
              className="shrink-0 flex justify-center md:justify-end"
            >
              <Image
                src="/quill-inkwell.png"
                alt="Ornate quill pen and inkwell"
                width={841}
                height={979}
                priority
                className="w-56 sm:w-64 md:w-72 lg:w-80 xl:w-[360px] h-auto select-none drop-shadow-[0_18px_32px_rgba(15,23,42,0.18)] dark:drop-shadow-[0_22px_38px_rgba(0,0,0,0.55)]"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Lead Story */}
      {featuredPosts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "100px" }}
          transition={{ duration: 0.45, ease }}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8"
        >
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-border">
            <div className="flex items-center space-x-2.5">
              <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 inline-block" />
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Lead Story
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">Curated Dispatch</span>
          </div>

          <div className="grid grid-cols-1">
            {featuredPosts.map((post) => (
              <ArticleCard key={post.id} post={post} variant="featured" />
            ))}
          </div>
        </motion.section>
      )}

      {/* Technology & AI Section */}
      {techPosts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "100px" }}
          transition={{ duration: 0.45, ease }}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-400 inline-block" />
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-foreground">
                Technology & Intelligence
              </h2>
            </div>
            <Link
              href="/technology"
              className="group inline-flex items-center space-x-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline transition-colors"
            >
              <span>Explore all</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {techPosts.map((post) => (
              <ArticleCard key={post.id} post={post} variant="standard" />
            ))}
          </div>
        </motion.section>
      )}

      {/* Science & Cosmos Section */}
      {sciencePosts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "100px" }}
          transition={{ duration: 0.45, ease }}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400 inline-block" />
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-foreground">
                Science & Cosmos
              </h2>
            </div>
            <Link
              href="/science"
              className="group inline-flex items-center space-x-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline transition-colors"
            >
              <span>Explore all</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sciencePosts.map((post) => (
              <ArticleCard key={post.id} post={post} variant="standard" />
            ))}
          </div>
        </motion.section>
      )}

      {/* Coding & Architecture Section */}
      {codingPosts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "100px" }}
          transition={{ duration: 0.45, ease }}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400 inline-block" />
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-foreground">
                Engineering & Architecture
              </h2>
            </div>
            <Link
              href="/coding"
              className="group inline-flex items-center space-x-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline transition-colors"
            >
              <span>Explore all</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {codingPosts.map((post) => (
              <ArticleCard key={post.id} post={post} variant="standard" />
            ))}
          </div>
        </motion.section>
      )}

      {/* Literary & Creative Quarter */}
      {creativePosts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "100px" }}
          transition={{ duration: 0.45, ease }}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 dark:bg-amber-400 inline-block" />
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-foreground">
                The Literary Quarter
              </h2>
            </div>
            <Link
              href="/creative"
              className="group inline-flex items-center space-x-1 text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline transition-colors"
            >
              <span>Explore poetry & prose</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {creativePosts.map((post) => (
              <ArticleCard
                key={post.id}
                post={post}
                variant={post.contentType === "QUOTE" ? "quote" : "creative"}
              />
            ))}
          </div>
        </motion.section>
      )}

      {/* Notes & Fragments */}
      {notesPosts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "100px" }}
          transition={{ duration: 0.45, ease }}
          className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-600 dark:bg-cyan-400 inline-block" />
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-foreground">
                Field Notes & Fragments
              </h2>
            </div>
            <Link
              href="/notes"
              className="group inline-flex items-center space-x-1 text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline transition-colors"
            >
              <span>View archive</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {notesPosts.map((post) => (
              <ArticleCard key={post.id} post={post} variant="compact" />
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
