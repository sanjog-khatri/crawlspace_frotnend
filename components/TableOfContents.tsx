import { TocItem } from "@/lib/markdown";

export default function TableOfContents({ items }: { items: TocItem[] }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Table of contents" className="font-mono text-[13px]">
      <p className="uppercase tracking-wide text-ink-soft mb-3">On this page</p>
      <ol className="space-y-2 border-l border-hairline pl-4">
        {items.map((item) => (
          <li key={item.slug} className={item.level === 3 ? "ml-3" : ""}>
            <a href={`#${item.slug}`} className="text-ink-soft hover:text-foundation transition-colors">
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
