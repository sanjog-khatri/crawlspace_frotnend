import type { Metadata } from "next";
import { getPosts } from "@/lib/api";
import PostCard from "@/components/PostCard";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  return {
    title: `Posts tagged “${decoded}”`,
    description: `All posts tagged ${decoded}.`,
    alternates: { canonical: `/tag/${tag}` },
    robots: { index: false, follow: true }, // avoid thin tag-page duplication in the index
  };
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  const { posts } = await getPosts({ tag: decoded, limit: 30 });

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <p className="font-mono text-xs uppercase tracking-widest text-signal-good mb-3">Tag</p>
      <h1 className="font-display text-4xl font-semibold text-ink">#{decoded}</h1>
      <section className="mt-10">
        {posts.length === 0 ? (
          <p className="text-ink-soft font-mono text-sm py-10">No posts with this tag yet.</p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </section>
    </div>
  );
}
