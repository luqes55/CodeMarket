
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

import { apiFetch } from "@/lib/api";
import PostDetail, {
  PostDetailData,
} from "@/components/profile/PostDetail";

export default function PostPage() {
  const params = useParams();
  const { getToken, isLoaded } = useAuth();

  const [post, setPost] =
    useState<PostDetailData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    async function loadPost() {
      try {
        setLoading(true);
        setError("");

        const token = await getToken();

        const postId = params.id;

        const response =
          await apiFetch<PostDetailData>(
            token,
            `/posts/${postId}`,
          );

        setPost(response);
      } catch (error) {
        console.error(
          "Error cargando publicación:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la publicación.",
        );
      } finally {
        setLoading(false);
      }
    }

    if (isLoaded && params?.id) {
      loadPost();
    }
  }, [
    isLoaded,
    params,
    getToken,
  ]);

  if (loading) {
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
            {error ||
              "La publicación no existe."}
          </p>
        </div>
      </main>
    );
  }

  return <PostDetail post={post} />;
}
