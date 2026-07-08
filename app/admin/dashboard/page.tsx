"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAllPostsAdmin, deletePost } from "@/lib/api";
import { getToken, clearSession, getEmail } from "@/lib/auth";
import { format } from "date-fns";

type Row = {
  id: string;
  title: string;
  slug: string;
  status: string;
  seo_score: number;
  updated_at: string;
  categories?: { name: string } | null;
};

function scoreColor(score: number) {
  if (score >= 80) return "text-signal-good";
  if (score >= 50) return "text-signal-fair";
  return "text-signal-poor";
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }
    getAllPostsAdmin(token)
      .then(setPosts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [router]);

  async function handleDelete(id: string) {
    const token = getToken();
    if (!token) return;
    if (!confirm("Delete this post? This can't be undone.")) return;
    await deletePost(token, id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  function handleLogout() {
    clearSession();
    router.push("/admin/login");
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-soft mb-2">
            Signed in as {getEmail()}
          </p>
          <h1 className="font-display text-3xl font-semibold text-ink">Posts</h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/redirects"
            className="font-mono text-xs px-4 py-2 rounded-full border border-hairline text-ink-soft hover:border-foundation hover:text-foundation transition-colors"
          >
            Redirects
          </Link>
          <Link
            href="/admin/posts/new"
            className="font-mono text-xs px-4 py-2 rounded-full bg-foundation text-paper-raised hover:bg-foundation-soft transition-colors"
          >
            + New post
          </Link>
          <button
            onClick={handleLogout}
            className="font-mono text-xs px-4 py-2 rounded-full border border-hairline text-ink-soft hover:border-signal-poor hover:text-signal-poor transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>

      {loading && <p className="font-mono text-sm text-ink-soft">Loading…</p>}
      {error && <p className="text-signal-poor text-sm">{error}</p>}

      {!loading && posts.length === 0 && (
        <p className="font-mono text-sm text-ink-soft py-10">
          No posts yet. Create your first one.
        </p>
      )}

      <div className="divide-y divide-hairline border-t border-hairline mt-2">
        {posts.map((post) => (
          <div key={post.id} className="flex items-center justify-between py-4 gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-ink-soft mb-1">
                <span
                  className={`px-2 py-0.5 rounded-full border border-hairline ${
                    post.status === "published" ? "text-signal-good" : "text-ink-soft"
                  }`}
                >
                  {post.status}
                </span>
                {post.categories?.name && <span>{post.categories.name}</span>}
                <span>·</span>
                <span>{format(new Date(post.updated_at), "MMM d, yyyy")}</span>
              </div>
              <Link href={`/admin/posts/${post.id}`} className="font-display text-lg text-ink hover:text-foundation transition-colors truncate block">
                {post.title || "(untitled)"}
              </Link>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className={`font-mono text-sm font-semibold ${scoreColor(post.seo_score)}`}>
                {post.seo_score}/100
              </span>
              <button
                onClick={() => handleDelete(post.id)}
                className="font-mono text-xs text-ink-soft hover:text-signal-poor transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
