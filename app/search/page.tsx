"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPosts, Post } from "@/lib/api";
import { format } from "date-fns";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const trimmedQuery = query.trim();

  useEffect(() => {
    if (!trimmedQuery) return;
    let cancelled = false;
    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const { posts } = await getPosts({ q: trimmedQuery, limit: 20 });
        if (!cancelled) {
          setResults(posts);
          setSearched(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [trimmedQuery]);

  const showEmptyQueryState = !trimmedQuery;
  const showNoResults = !showEmptyQueryState && !loading && searched && results.length === 0;

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <p className="font-mono text-xs uppercase tracking-widest text-signal-good mb-3">Search</p>
      <h1 className="font-display text-4xl font-semibold text-ink mb-8">Find a post</h1>

      <input
        autoFocus
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search titles, excerpts, and body copy…"
        className="w-full text-lg px-4 py-3 rounded-md border border-hairline bg-paper-raised focus:border-foundation outline-none"
        aria-label="Search posts"
      />

      <div className="mt-8">
        {loading && <p className="font-mono text-sm text-ink-soft">Searching…</p>}
        {showNoResults && (
          <p className="font-mono text-sm text-ink-soft">No results for “{trimmedQuery}”.</p>
        )}
        {!showEmptyQueryState && results.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="block py-5 border-b border-hairline group"
          >
            <div className="font-mono text-xs text-ink-soft mb-1">
              {post.published_at ? format(new Date(post.published_at), "MMM d, yyyy") : ""}
            </div>
            <h2 className="font-display text-xl font-semibold text-ink group-hover:text-foundation transition-colors">
              {post.title}
            </h2>
            <p className="text-ink-soft mt-1 line-clamp-2">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
