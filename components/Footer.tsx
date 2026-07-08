import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-hairline mt-24">
      <div className="mx-auto max-w-5xl px-5 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="font-display text-lg text-ink">Crawlspace</p>
          <p className="text-sm text-ink-soft mt-1 max-w-md">
            Technical SEO, content strategy, and web performance — written by
            someone who audits sites for a living, not a content mill.
          </p>
        </div>
        <div className="flex gap-5 font-mono text-[13px] text-ink-soft">
          <Link href="/rss.xml" className="hover:text-foundation transition-colors">
            RSS
          </Link>
          <Link href="/sitemap.xml" className="hover:text-foundation transition-colors">
            Sitemap
          </Link>
          <Link href="/admin/login" className="hover:text-foundation transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
