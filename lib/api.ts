const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type SeoCheck = { id: string; label: string; pass: boolean; detail: string };
export type SeoReport = {
  score: number;
  grade: "Good" | "Needs work" | "Poor";
  checks: SeoCheck[];
  stats: {
    wordCount: number;
    readingTime: number;
    readability: number;
    readabilityLabel: string;
    headingCount: number;
    imageCount: number;
    internalLinkCount: number;
    externalLinkCount: number;
    keywordDensity: number | null;
  };
};

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string;
  featured_image_alt: string;
  category_id: string | null;
  categories?: { name: string; slug: string } | null;
  tags: string[];
  author: string;
  status: "draft" | "published";
  meta_title: string;
  meta_description: string;
  focus_keyword: string;
  canonical_url: string;
  og_image: string;
  reading_time_minutes: number;
  word_count: number;
  seo_score: number;
  seo_report: SeoReport;
  published_at: string | null;
  updated_at: string;
  created_at: string;
};

export type Category = { id: string; name: string; slug: string; description: string };

async function safeJson<T>(res: Response, fallback: T): Promise<T> {
  if (!res.ok) return fallback;
  try {
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

// Wraps fetch so a down/unreachable API degrades pages to empty state
// instead of throwing and taking down the whole route (or the build).
async function safeFetch<T>(url: string, init: RequestInit | undefined, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, init);
    return await safeJson<T>(res, fallback);
  } catch (err) {
    console.error(`[api] request failed: ${url}`, (err as Error).message);
    return fallback;
  }
}

export async function getPosts(params: { page?: number; limit?: number; category?: string; tag?: string; q?: string } = {}) {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  if (params.category) search.set("category", params.category);
  if (params.tag) search.set("tag", params.tag);
  if (params.q) search.set("q", params.q);

  return safeFetch<{ posts: Post[]; total: number; page: number; limit: number }>(
    `${API_URL}/api/posts?${search.toString()}`,
    { next: { revalidate: 60 } },
    { posts: [], total: 0, page: 1, limit: 10 }
  );
}

export async function getPostBySlug(slug: string) {
  return safeFetch<{ post: Post; related: Post[] } | null>(
    `${API_URL}/api/posts/slug/${encodeURIComponent(slug)}`,
    { next: { revalidate: 60 } },
    null
  );
}

export async function getSitemapData() {
  return safeFetch<{ slug: string; updated_at: string; published_at: string }[]>(
    `${API_URL}/api/posts/sitemap-data`,
    { next: { revalidate: 3600 } },
    []
  );
}

export async function getCategories() {
  return safeFetch<Category[]>(`${API_URL}/api/categories`, { next: { revalidate: 3600 } }, []);
}

// ---------- Admin (authenticated) ----------

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const body = await safeJson<{ error?: string }>(res, {});
    throw new Error(body.error || "Login failed");
  }
  return res.json() as Promise<{ token: string; email: string }>;
}

function authHeaders(token: string) {
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export async function getAllPostsAdmin(token: string) {
  const res = await fetch(`${API_URL}/api/posts/admin/all`, { headers: authHeaders(token), cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load posts");
  return res.json();
}

export async function getPostByIdAdmin(token: string, id: string) {
  const res = await fetch(`${API_URL}/api/posts/admin/${id}`, { headers: authHeaders(token), cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load post");
  return res.json() as Promise<Post>;
}

export async function analyzePost(token: string, payload: Partial<Post>) {
  const res = await fetch(`${API_URL}/api/posts/analyze`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to analyze post");
  return res.json() as Promise<SeoReport>;
}

export async function createPost(token: string, payload: Partial<Post>) {
  const res = await fetch(`${API_URL}/api/posts`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await safeJson<{ error?: string }>(res, {});
    throw new Error(body.error || "Failed to create post");
  }
  return res.json() as Promise<Post>;
}

export async function updatePost(token: string, id: string, payload: Partial<Post>) {
  const res = await fetch(`${API_URL}/api/posts/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await safeJson<{ error?: string }>(res, {});
    throw new Error(body.error || "Failed to update post");
  }
  return res.json() as Promise<Post>;
}

export async function deletePost(token: string, id: string) {
  const res = await fetch(`${API_URL}/api/posts/${id}`, { method: "DELETE", headers: authHeaders(token) });
  if (!res.ok) throw new Error("Failed to delete post");
}

export async function getCategoriesAdmin(token: string) {
  const res = await fetch(`${API_URL}/api/categories`, { headers: authHeaders(token), cache: "no-store" });
  return res.json() as Promise<Category[]>;
}

export async function createCategory(token: string, payload: { name: string; slug: string; description?: string }) {
  const res = await fetch(`${API_URL}/api/categories`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create category");
  return res.json();
}

export async function getRedirects(token: string) {
  const res = await fetch(`${API_URL}/api/redirects`, { headers: authHeaders(token), cache: "no-store" });
  return res.json();
}

export async function createRedirect(token: string, payload: { from_path: string; to_path: string; status_code?: number }) {
  const res = await fetch(`${API_URL}/api/redirects`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create redirect");
  return res.json();
}

export async function deleteRedirect(token: string, id: string) {
  const res = await fetch(`${API_URL}/api/redirects/${id}`, { method: "DELETE", headers: authHeaders(token) });
  if (!res.ok) throw new Error("Failed to delete redirect");
}

export { API_URL };
