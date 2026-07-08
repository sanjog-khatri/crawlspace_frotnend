import { API_URL } from "@/lib/api";

export const revalidate = 300;
export const dynamic = "force-dynamic";

const EMPTY_FEED = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Crawlspace</title><description>Feed temporarily unavailable.</description></channel></rss>`;

export async function GET() {
  try {
    const res = await fetch(`${API_URL}/rss.xml`, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const xml = await res.text();
    return new Response(xml, {
      headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
    });
  } catch (err) {
    console.error("[rss] failed to fetch feed from API", (err as Error).message);
    return new Response(EMPTY_FEED, {
      status: 200,
      headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
    });
  }
}
