import Link from "next/link";
import Image from "next/image";
import { Post } from "@/lib/api";
import { format } from "date-fns";

export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="group py-8 border-b border-hairline last:border-0">
      <Link href={`/blog/${post.slug}`} className="flex flex-col sm:flex-row gap-5">
        {post.featured_image && (
          <div className="relative w-full sm:w-40 h-40 sm:h-28 shrink-0 overflow-hidden rounded-md bg-paper-raised">
            <Image
              src={post.featured_image}
              alt={post.featured_image_alt || post.title}
              fill
              sizes="(max-width: 640px) 100vw, 160px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-wide text-ink-soft mb-2">
            {post.categories?.name && <span>{post.categories.name}</span>}
            {post.categories?.name && <span aria-hidden="true">·</span>}
            <time dateTime={post.published_at || undefined}>
              {post.published_at ? format(new Date(post.published_at), "MMM d, yyyy") : "Draft"}
            </time>
            <span aria-hidden="true">·</span>
            <span>{post.reading_time_minutes} min read</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink group-hover:text-foundation transition-colors leading-snug">
            {post.title}
          </h2>
          <p className="text-ink-soft mt-2 line-clamp-2">{post.excerpt}</p>
        </div>
      </Link>
    </article>
  );
}
