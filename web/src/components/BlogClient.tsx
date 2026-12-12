'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, Search, User, X } from 'lucide-react';
import type { LandingBlogPost, LandingPageConfig } from '@/lib/types';

export function BlogClient({ config }: { config: LandingPageConfig }) {
  const posts = (config.blogPosts || []).filter((p) => p.isPublished !== false);
  const categories = ['ALL', ...Array.from(new Set(posts.map((p) => p.category.toUpperCase())))];

  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [query, setQuery] = useState('');
  const [activePost, setActivePost] = useState<LandingBlogPost | null>(null);

  const filtered = posts.filter((p) => {
    const matchesCat =
      selectedCategory === 'ALL' || p.category.toUpperCase() === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.excerpt.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="font-mulish min-h-screen bg-[#151515] text-white">
      {/* Header */}
      <header className="border-b border-[#252525] bg-[#0a0a0a]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <img
              src={config.brand.logoUrl || '/infinity-logo.png'}
              alt={`${config.brand.name} ${config.brand.accentWord}`}
              className="h-14 w-auto rounded-md object-contain"
            />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-oswald inline-flex items-center gap-1.5 border border-white/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#f36100] hover:text-[#f36100]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <Link
              href="/?register=1"
              className="font-oswald bg-[#f36100] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#bf4b00]"
            >
              Join Now
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#0a0a0a] py-16 text-center">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${config.heroSlides[0]?.imageUrl || ''})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/70 to-[#151515]" />
        <div className="relative z-10 mx-auto max-w-[800px] px-4">
          <span className="font-mulish mb-2 block text-sm font-bold tracking-[3px] uppercase text-[#f36100]">
            TIPS &amp; GUIDES
          </span>
          <h1 className="font-oswald text-4xl font-bold uppercase text-white sm:text-6xl">
            INFINITY <span className="text-[#f36100]">FITNESS</span> BLOG
          </h1>
          <p className="mt-3 text-sm text-[#c4c4c4] sm:text-base">
            Training science, Indian nutrition blueprints, and recovery insights from our coaches.
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="mb-10 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`font-oswald px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  selectedCategory === cat
                    ? 'bg-[#f36100] text-white'
                    : 'border border-[#2e2e2e] bg-[#0a0a0a] text-[#c4c4c4] hover:border-[#f36100] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c8c8c]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full border border-[#2e2e2e] bg-[#0a0a0a] py-2.5 pl-9 pr-3 text-sm text-white placeholder-[#8c8c8c] focus:border-[#f36100] focus:outline-none"
            />
          </div>
        </div>

        {/* Blog Grid */}
        {filtered.length === 0 ? (
          <div className="border border-[#2e2e2e] bg-[#0a0a0a] p-12 text-center">
            <p className="font-oswald text-xl uppercase text-white">No articles found</p>
            <p className="mt-2 text-sm text-[#a9a9a9]">
              Try another keyword or add posts from Admin → Landing Page → Blog Posts.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.08 }}
                onClick={() => setActivePost(post)}
                className="group cursor-pointer overflow-hidden border border-[#2e2e2e] bg-[#0a0a0a] transition hover:border-[#f36100]"
              >
                <div className="relative h-56 overflow-hidden bg-[#1a1a1a]">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="font-oswald absolute left-4 top-4 bg-[#f36100] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                    {post.category}
                  </span>
                </div>

                <div className="p-6">
                  <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-[#8c8c8c]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#f36100]" />
                      {post.publishedAt}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#f36100]" />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 className="font-oswald mb-2.5 text-xl font-semibold uppercase leading-snug text-white transition-colors group-hover:text-[#f36100]">
                    {post.title}
                  </h2>
                  <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-[#a9a9a9]">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center justify-between border-t border-[#1f1f1f] pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#c4c4c4]">
                      <User className="h-3.5 w-3.5 text-[#f36100]" />
                      {post.author}
                    </span>
                    <span className="font-oswald font-bold uppercase tracking-wider text-[#f36100]">
                      Read More →
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* Article Reader Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 px-4 py-10 backdrop-blur-sm"
          onClick={() => setActivePost(null)}
        >
          <div
            className="relative my-auto w-full max-w-2xl overflow-hidden border border-[#2e2e2e] bg-[#0a0a0a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close article"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#f36100] text-white hover:bg-[#bf4b00]"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="h-64 w-full overflow-hidden bg-[#1a1a1a]">
              <img
                src={activePost.imageUrl}
                alt={activePost.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-[#a9a9a9]">
                <span className="font-oswald bg-[#f36100] px-2.5 py-0.5 font-bold uppercase tracking-wider text-white">
                  {activePost.category}
                </span>
                <span>{activePost.publishedAt}</span>
                <span>•</span>
                <span>{activePost.readTime}</span>
                <span>•</span>
                <span>{activePost.author}</span>
              </div>
              <h2 className="font-oswald mb-4 text-2xl font-bold uppercase text-white sm:text-3xl">
                {activePost.title}
              </h2>
              <div className="space-y-4 whitespace-pre-line text-sm leading-7 text-[#d0d0d0]">
                {activePost.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
