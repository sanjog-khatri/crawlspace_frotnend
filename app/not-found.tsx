import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-signal-poor mb-3">404</p>
      <h1 className="font-display text-4xl font-semibold text-ink">This page isn&apos;t in the index.</h1>
      <p className="text-ink-soft mt-4 max-w-md mx-auto">
        The URL doesn&apos;t match a published post. If you followed a link here,
        it may be worth a redirect — check the sitemap for what does exist.
      </p>
      <Link
        href="/"
        className="inline-block mt-8 font-mono text-sm px-5 py-2.5 rounded-full bg-foundation text-paper-raised hover:bg-foundation-soft transition-colors"
      >
        Back to the index
      </Link>
    </div>
  );
}
