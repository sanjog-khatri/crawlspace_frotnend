"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getRedirects, createRedirect, deleteRedirect } from "@/lib/api";
import { getToken } from "@/lib/auth";

type Redirect = { id: string; from_path: string; to_path: string; status_code: number; hits: number };

export default function RedirectsPage() {
  const router = useRouter();
  const [redirects, setRedirects] = useState<Redirect[]>([]);
  const [fromPath, setFromPath] = useState("");
  const [toPath, setToPath] = useState("");
  const [statusCode, setStatusCode] = useState(301);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }
    getRedirects(token).then(setRedirects).catch((e) => setError(e.message));
  }, [router]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const token = getToken();
    if (!token) return;
    try {
      const created = await createRedirect(token, { from_path: fromPath, to_path: toPath, status_code: statusCode });
      setRedirects((prev) => [created, ...prev]);
      setFromPath("");
      setToPath("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create redirect");
    }
  }

  async function handleDelete(id: string) {
    const token = getToken();
    if (!token) return;
    await deleteRedirect(token, id);
    setRedirects((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-soft mb-3">Technical SEO</p>
      <h1 className="font-display text-3xl font-semibold text-ink mb-2">Redirects</h1>
      <p className="text-ink-soft mb-8">
        Map retired or renamed URLs to their new destination so link equity
        and rankings aren&apos;t lost when a slug changes.
      </p>

      <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto] gap-3 mb-10">
        <input
          value={fromPath}
          onChange={(e) => setFromPath(e.target.value)}
          placeholder="/old-path"
          required
          className="px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation font-mono text-sm"
        />
        <input
          value={toPath}
          onChange={(e) => setToPath(e.target.value)}
          placeholder="/blog/new-slug"
          required
          className="px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation font-mono text-sm"
        />
        <select
          value={statusCode}
          onChange={(e) => setStatusCode(Number(e.target.value))}
          className="px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation font-mono text-sm"
        >
          <option value={301}>301</option>
          <option value={302}>302</option>
        </select>
        <button className="font-mono text-sm px-4 py-2 rounded-full bg-foundation text-paper-raised hover:bg-foundation-soft transition-colors">
          Add
        </button>
      </form>

      {error && <p className="text-signal-poor text-sm mb-4">{error}</p>}

      <div className="divide-y divide-hairline border-t border-hairline">
        {redirects.map((r) => (
          <div key={r.id} className="flex items-center justify-between py-3 font-mono text-sm">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-ink truncate">{r.from_path}</span>
              <span className="text-ink-soft">→</span>
              <span className="text-foundation truncate">{r.to_path}</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full border border-hairline text-ink-soft">
                {r.status_code}
              </span>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-ink-soft text-xs">{r.hits} hits</span>
              <button onClick={() => handleDelete(r.id)} className="text-ink-soft hover:text-signal-poor transition-colors">
                Delete
              </button>
            </div>
          </div>
        ))}
        {redirects.length === 0 && <p className="text-ink-soft py-6 font-mono text-sm">No redirects yet.</p>}
      </div>
    </div>
  );
}
