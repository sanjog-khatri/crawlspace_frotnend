import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-hairline bg-paper/95 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-5xl px-5 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 group">
          <span
            className="w-2.5 h-2.5 rounded-full bg-signal-good group-hover:bg-foundation transition-colors"
            aria-hidden="true"
          />
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            Crawlspace
          </span>
        </Link>
        <nav className="flex items-center gap-6 font-mono text-[13px] uppercase tracking-wide text-ink-soft">
          <Link href="/" className="hover:text-foundation transition-colors">
            Index
          </Link>
          <Link href="/category/technical-seo" className="hover:text-foundation transition-colors hidden sm:inline">
            Technical SEO
          </Link>
          <Link href="/category/content-strategy" className="hover:text-foundation transition-colors hidden sm:inline">
            Content
          </Link>
          <Link href="/search" className="hover:text-foundation transition-colors">
            Search
          </Link>
        </nav>
      </div>
    </header>
  );
}
