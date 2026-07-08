"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPostByIdAdmin, Post } from "@/lib/api";
import { getToken } from "@/lib/auth";
import PostEditor from "@/components/PostEditor";

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/admin/login");
      return;
    }
    getPostByIdAdmin(token, id).then(setPost).catch((e) => setError(e.message));
  }, [id, router]);

  if (error) return <p className="mx-auto max-w-5xl px-5 py-14 text-signal-poor">{error}</p>;
  if (!post) return <p className="mx-auto max-w-5xl px-5 py-14 font-mono text-sm text-ink-soft">Loading…</p>;

  return <PostEditor initial={post} postId={post.id} />;
}
