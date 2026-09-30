"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

import { apiFetch } from "@/lib/api";
import { User } from "@/types/user";

interface ProfilePost {
  _id: string;
  content: string;
  type: "post" | "promotion" | "event";
  images: string[];
  createdAt: string;
  likesCount?: number;
  commentsCount?: number;
}

interface ProfilePostsResponse {
  posts: ProfilePost[];
  nextCursor: string | null;
}

interface ProfilePostsProps {
  user: User;
}

export default function ProfilePosts({
  user,
}: ProfilePostsProps) {
  const { getToken } = useAuth();

  const [posts, setPosts] = useState<ProfilePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");

        const token = await getToken();

        if (!token) {
          throw new Error(
            "No se pudo obtener el token de autenticación.",
          );
        }
    
        const response =
          await apiFetch<ProfilePostsResponse>(
            token,
            `/posts/user/${user._id}`,
          );

        setPosts(response.posts);
      } catch (error) {
        console.error(
          "Error cargando publicaciones del perfil:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las publicaciones.",
        );
      } finally {
        setLoading(false);
      }
    }

    if (user?._id) {
      loadPosts();
    }
  }, [user?._id, getToken]);

  return (
    <section className="mt-6">

      {loading && (
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando publicaciones...
          </p>
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
          <h3 className="font-semibold text-gray-900">
            Aún no tienes publicaciones
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Cuando publiques algo, aparecerá aquí.
          </p>
        </div>
      )}

      {!loading && !error && posts.length > 0 && (
        <div className="space-y-4 mb-20">
          {posts.map((post) => (
            <article
              key={post._id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              <div className="p-5 ">
                <p className="whitespace-pre-wrap text-gray-900">
                  {post.content}
                </p>

                <p className="mt-3 text-xs text-gray-500">
                  {new Date(
                    post.createdAt,
                  ).toLocaleDateString("es-CO", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              {post.images?.length > 0 && (
                <div className="grid grid-cols-1 gap-1">
                  {post.images.map(
                    (image, index) => (
                      <img
                        key={`${post._id}-${index}`}
                        src={image}
                        alt={`Imagen de la publicación ${index + 1}`}
                        className="max-h-[500px] w-full object-cover"
                      />
                    ),
                  )}
                </div>
              )}

              <div className="flex gap-6 border-t px-5 py-3 text-sm text-gray-500">
                <span>
                  {post.likesCount ?? 0} Me gusta
                </span>

                <span>
                  {post.commentsCount ?? 0} Comentarios
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}