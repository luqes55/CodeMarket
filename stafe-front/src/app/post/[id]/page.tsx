
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

import { apiFetch } from "@/lib/api";
import PostDetail, {
  PostDetailData,
} from "@/components/profile/PostDetail";

export default function PostPage() {
  const params = useParams<{ id: string }>();
  const postId = params.id;

  const { getToken, isLoaded } = useAuth();

  const [post, setPost] =
    useState<PostDetailData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded || !postId) return;

    let cancelled = false;

    async function loadPost() {
      try {
        setLoading(true);
        setError("");

        const token = await getToken();

        const response = await apiFetch<PostDetailData>(
          token,
          `/posts/${postId}`,
        );

        if (!cancelled) {
          setPost(response);
        }
      } catch (err) {
        console.error(
          "Error cargando publicación:",
          err,
        );

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar la publicación.",
          );
          setPost(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPost();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, postId, getToken]);

  if (!isLoaded || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm text-gray-500">
          Cargando publicación...
        </p>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="text-center">
          <h1 className="text-lg font-semibold text-gray-900">
            No se pudo cargar la publicación
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {error || "La publicación no existe."}
          </p>
        </div>
      </main>
    );
  }

  return <PostDetail post={post} />;
}
