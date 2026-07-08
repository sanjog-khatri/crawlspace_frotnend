import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Script from "next/script";
import { format } from "date-fns";
import { getPostBySlug, getSitemapData } from "@/lib/api";
import { markdownToHtml, extractToc } from "@/lib/markdown";
import { articleSchema, breadcrumbSchema, SITE_URL } from "@/lib/schema";
import SeoScoreRing from "@/components/SeoScoreRing";
import TableOfContents from "@/components/TableOfContents";
import PostCard from "@/components/PostCard";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getSitemapData();
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPostBySlug(slug);
  if (!data?.post) return {};
  const { post } = data;

  const title = post.meta_title || post.title;
  const description = post.meta_description || post.excerpt;
  const canonical = post.canonical_url || `/blog/${post.slug}`;
  const image = post.og_image || post.featured_image;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/blog/${post.slug}`,
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at,
      authors: [post.author],
      tags: post.tags,
      images: image ? [{ url: image, width: 1200, height: 630, alt: post.featured_image_alt || post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPostBySlug(slug);
  if (!data?.post) return notFound();

  const { post, related } = data;
  const html = await markdownToHtml(post.content);
  const toc = extractToc(post.content);

  const breadcrumbs = [
    { name: "Index", url: SITE_URL },
    ...(post.categories ? [{ name: post.categories.name, url: `${SITE_URL}/category/${post.categories.slug}` }] : []),
    { name: post.title, url: `${SITE_URL}/blog/${post.slug}` },
  ];

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <Script
        id="ld-article"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema(post)) }}
      />
      <Script
        id="ld-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbs)) }}
      />

      {/* Breadcrumb nav (visible, matches BreadcrumbList schema) */}
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-ink-soft mb-8">
        <ol className="flex flex-wrap items-center gap-1.5">
          {breadcrumbs.map((b, i) => (
            <li key={b.url} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === breadcrumbs.length - 1 ? (
                <span className="text-ink">{b.name}</span>
              ) : (
                <Link href={b.url.replace(SITE_URL, "")} className="hover:text-foundation transition-colors">
                  {b.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-12">
        <article>
          <header className="mb-8">
            {post.categories?.name && (
              <Link
                href={`/category/${post.categories.slug}`}
                className="font-mono text-xs uppercase tracking-wide text-foundation"
              >
                {post.categories.name}
              </Link>
            )}
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink mt-3 leading-tight">
              {post.title}
            </h1>
            <p className="text-lg text-ink-soft mt-3">{post.excerpt}</p>

            <div className="flex flex-wrap items-center gap-4 mt-6 font-mono text-xs text-ink-soft">
              <span>{post.author}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={post.published_at || undefined}>
                {post.published_at ? format(new Date(post.published_at), "MMMM d, yyyy") : "Draft"}
              </time>
              <span aria-hidden="true">·</span>
              <span>{post.reading_time_minutes} min read</span>
              <span aria-hidden="true">·</span>
              <span>{post.word_count.toLocaleString()} words</span>
            </div>
          </header>

          {post.featured_image && (
            <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden mb-10 bg-paper-raised">
              <Image
                src={post.featured_image}
                alt={post.featured_image_alt || post.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
                className="object-cover"
              />
            </div>
          )}

          <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} />

          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-hairline">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tag/${encodeURIComponent(tag)}`}
                  className="font-mono text-xs px-3 py-1 rounded-full border border-hairline text-ink-soft hover:border-foundation hover:text-foundation transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </article>

        {/* Diagnostic rail — signature element: the score is real content, not decoration */}
        <aside className="lg:sticky lg:top-24 h-fit space-y-8">
          <div className="border border-hairline rounded-lg p-4 bg-paper-raised">
            <SeoScoreRing score={post.seo_score} />
            <p className="text-[11px] text-ink-soft mt-3 leading-relaxed font-mono">
              Scored against 15 on-page checks: title/meta length, keyword
              placement, readability, structure, and internal linking.
            </p>
          </div>
          <TableOfContents items={toc} />
        </aside>
      </div>

      {related?.length > 0 && (
        <section className="mt-20 pt-10 border-t border-hairline">
          <h2 className="font-display text-2xl font-semibold text-ink mb-2">Related reading</h2>
          <div>
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
