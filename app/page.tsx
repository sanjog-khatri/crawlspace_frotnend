import Link from "next/link";
import type { Metadata } from "next";
import { getPosts, getCategories } from "@/lib/api";
import PostCard from "@/components/PostCard";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [{ posts }, categories] = await Promise.all([getPosts({ limit: 10 }), getCategories()]);

  return (
    <div className="mx-auto max-w-5xl px-5">
      {/* Hero — the thesis of the whole site, stated plainly */}
      <section className="pt-16 pb-12 border-b border-hairline">
        <p className="font-mono text-xs uppercase tracking-widest text-signal-good mb-4">
          Live audit trail · every post scored
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-ink max-w-2xl leading-[1.1]">
          The technical foundation under every page that ranks.
        </h1>
        <p className="text-lg text-ink-soft mt-5 max-w-xl leading-relaxed">
          Written after auditing 50+ production sites. No recycled listicles —
          real fixes for crawl budget, Core Web Vitals, structured data, and
          content architecture, with the SEO scorecard shown in the open.
        </p>
        <div className="flex flex-wrap gap-3 mt-7 font-mono text-xs uppercase tracking-wide">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="px-3 py-1.5 rounded-full border border-hairline text-ink-soft hover:border-foundation hover:text-foundation transition-colors"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Post index */}
      <section className="py-4">
        {posts.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-mono text-sm text-ink-soft">
              No published posts yet. Publish your first one from{" "}
              <Link href="/admin/login" className="underline text-foundation">
                /admin
              </Link>
              .
            </p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </section>
    </div>
  );
}
