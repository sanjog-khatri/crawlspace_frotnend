"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { analyzePost, createPost, updatePost, getCategoriesAdmin, Category, Post, SeoReport } from "@/lib/api";
import { getToken } from "@/lib/auth";
import SeoScoreRing from "./SeoScoreRing";
import SerpPreview from "./SerpPreview";

type FormState = Partial<Post> & { tagsInput?: string };

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function PostEditor({ initial, postId }: { initial?: Post; postId?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(
    initial
      ? { ...initial, tagsInput: (initial.tags || []).join(", ") }
      : {
          title: "",
          slug: "",
          excerpt: "",
          content: "",
          featured_image: "",
          featured_image_alt: "",
          author: "Sanjog Khatri",
          status: "draft",
          meta_title: "",
          meta_description: "",
          focus_keyword: "",
          canonical_url: "",
          og_image: "",
          tagsInput: "",
        }
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [report, setReport] = useState<SeoReport | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }
    getCategoriesAdmin(token).then(setCategories).catch(() => {});
  }, [router]);

  const update = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  function handleTitleChange(title: string) {
    const patch: Partial<FormState> = { title };
    if (!slugTouched) patch.slug = slugify(title);
    update(patch);
  }

  // Debounced live SEO analysis
  const runAnalysis = useCallback(async (payload: FormState) => {
    const token = getToken();
    if (!token) return;
    try {
      const tags = (payload.tagsInput || "").split(",").map((t) => t.trim()).filter(Boolean);
      const res = await analyzePost(token, { ...payload, tags });
      setReport(res);
    } catch {
      // non-fatal — live scoring is best-effort
    }
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => runAnalysis(form), 500);
    return () => clearTimeout(handle);
  }, [form, runAnalysis]);

  async function handleSubmit(status: "draft" | "published") {
    setSaving(true);
    setError("");
    const token = getToken();
    if (!token) return;
    try {
      const tags = (form.tagsInput || "").split(",").map((t) => t.trim()).filter(Boolean);
      const rest: FormState = { ...form };
      delete rest.tagsInput;
      const payload = { ...rest, tags, status };

      if (postId) {
        await updatePost(token, postId, payload);
      } else {
        const created = await createPost(token, payload);
        router.push(`/admin/posts/${created.id}`);
        return;
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10">
        {/* Editor column */}
        <div className="space-y-5">
          <input
            value={form.title || ""}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Post title"
            className="w-full font-display text-3xl font-semibold px-0 py-2 border-0 border-b border-hairline bg-transparent focus:border-foundation outline-none"
          />

          <div className="flex items-center gap-2 font-mono text-xs text-ink-soft">
            <span>{SITE_URL}/blog/</span>
            <input
              value={form.slug || ""}
              onChange={(e) => {
                setSlugTouched(true);
                update({ slug: slugify(e.target.value) });
              }}
              className="flex-1 px-2 py-1 rounded border border-hairline bg-paper-raised outline-none focus:border-foundation"
            />
          </div>

          <textarea
            value={form.excerpt || ""}
            onChange={(e) => update({ excerpt: e.target.value })}
            placeholder="Excerpt (used as fallback meta description and in post cards)"
            rows={2}
            className="w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation resize-none"
          />

          <div className="flex items-center justify-between">
            <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">
              Content (Markdown)
            </label>
            <button
              type="button"
              onClick={() => setPreview((p) => !p)}
              className="font-mono text-xs text-foundation hover:underline"
            >
              {preview ? "Edit" : "Preview"}
            </button>
          </div>
          {preview ? (
            <div
              className="prose-article border border-hairline rounded-md p-4 min-h-[400px] bg-white"
              dangerouslySetInnerHTML={{ __html: (form.content || "").replace(/\n/g, "<br/>") }}
            />
          ) : (
            <textarea
              value={form.content || ""}
              onChange={(e) => update({ content: e.target.value })}
              placeholder={"## Start with a subheading\n\nWrite in Markdown. Use ![alt](url) for images and [text](/blog/other-post) for internal links."}
              rows={22}
              className="w-full px-3 py-3 rounded-md border border-hairline bg-white outline-none focus:border-foundation font-mono text-sm resize-y"
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">Featured image URL</label>
              <input
                value={form.featured_image || ""}
                onChange={(e) => update({ featured_image: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
              />
            </div>
            <div>
              <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">Featured image alt text</label>
              <input
                value={form.featured_image_alt || ""}
                onChange={(e) => update({ featured_image_alt: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">Category</label>
              <select
                value={form.category_id || ""}
                onChange={(e) => update({ category_id: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">Tags (comma separated)</label>
              <input
                value={form.tagsInput || ""}
                onChange={(e) => update({ tagsInput: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
              />
            </div>
          </div>

          <hr className="border-hairline" />
          <h3 className="font-mono text-xs uppercase tracking-widest text-ink-soft">SEO fields</h3>

          <div>
            <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">Focus keyword</label>
            <input
              value={form.focus_keyword || ""}
              onChange={(e) => update({ focus_keyword: e.target.value })}
              placeholder="the primary phrase you want this post to rank for"
              className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
            />
          </div>
          <div>
            <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">SEO title</label>
            <input
              value={form.meta_title || ""}
              onChange={(e) => update({ meta_title: e.target.value })}
              placeholder={form.title || "Defaults to the post title"}
              className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
            />
          </div>
          <div>
            <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">Meta description</label>
            <textarea
              value={form.meta_description || ""}
              onChange={(e) => update({ meta_description: e.target.value })}
              rows={2}
              className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">Canonical URL (optional)</label>
              <input
                value={form.canonical_url || ""}
                onChange={(e) => update({ canonical_url: e.target.value })}
                placeholder="Leave blank unless this content is republished"
                className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
              />
            </div>
            <div>
              <label className="font-mono text-xs uppercase tracking-wide text-ink-soft">OG image (optional)</label>
              <input
                value={form.og_image || ""}
                onChange={(e) => update({ og_image: e.target.value })}
                placeholder="Defaults to featured image"
                className="mt-1 w-full px-3 py-2 rounded-md border border-hairline bg-paper-raised outline-none focus:border-foundation"
              />
            </div>
          </div>

          {error && <p className="text-signal-poor text-sm">{error}</p>}

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => handleSubmit("draft")}
              disabled={saving}
              className="font-mono text-sm px-5 py-2.5 rounded-full border border-hairline text-ink hover:border-foundation transition-colors disabled:opacity-50"
            >
              Save draft
            </button>
            <button
              onClick={() => handleSubmit("published")}
              disabled={saving}
              className="font-mono text-sm px-5 py-2.5 rounded-full bg-foundation text-paper-raised hover:bg-foundation-soft transition-colors disabled:opacity-50"
            >
              {form.status === "published" ? "Update published post" : "Publish"}
            </button>
          </div>
        </div>

        {/* SEO sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 h-fit">
          {report && (
            <div className="border border-hairline rounded-lg p-4 bg-paper-raised">
              <SeoScoreRing score={report.score} size={64} />
              <ul className="mt-4 space-y-2">
                {report.checks.map((c) => (
                  <li key={c.id} className="flex items-start gap-2 text-[13px]">
                    <span className={c.pass ? "text-signal-good" : "text-signal-poor"}>
                      {c.pass ? "✓" : "✕"}
                    </span>
                    <span className={c.pass ? "text-ink-soft" : "text-ink"}>{c.label}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t border-hairline font-mono text-[11px] text-ink-soft space-y-1">
                <div>Words: {report.stats.wordCount}</div>
                <div>Reading time: {report.stats.readingTime} min</div>
                <div>
                  Readability: {report.stats.readability}/100 ({report.stats.readabilityLabel})
                </div>
                {report.stats.keywordDensity !== null && (
                  <div>Keyword density: {report.stats.keywordDensity}%</div>
                )}
              </div>
            </div>
          )}

          <SerpPreview
            title={form.meta_title || form.title || ""}
            description={form.meta_description || form.excerpt || ""}
            url={`${SITE_URL}/blog/${form.slug || "your-post-slug"}`}
          />
        </aside>
      </div>
    </div>
  );
}
