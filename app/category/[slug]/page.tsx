import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPosts, getCategories } from "@/lib/api";
import PostCard from "@/components/PostCard";

export const revalidate = 60;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description || `Posts about ${category.name}.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return notFound();

  const { posts } = await getPosts({ category: slug, limit: 30 });

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <p className="font-mono text-xs uppercase tracking-widest text-signal-good mb-3">Category</p>
      <h1 className="font-display text-4xl font-semibold text-ink">{category.name}</h1>
      {category.description && <p className="text-lg text-ink-soft mt-3 max-w-xl">{category.description}</p>}
      <section className="mt-10">
        {posts.length === 0 ? (
          <p className="text-ink-soft font-mono text-sm py-10">No posts published in this category yet.</p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </section>
    </div>
  );
}
