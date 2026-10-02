
"use client";

import { useEffect, useState } from "react";

import { User } from "@/types/user";
import PostCard, { Post } from "@/components/home/PostCard";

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

interface PublicProfilePostsProps {
  user: User;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3001/api";

export default function PublicProfilePosts({
  user,
}: PublicProfilePostsProps) {
  const [posts, setPosts] = useState<ProfilePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/posts/user/${user._id}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(
            "No se pudieron cargar las publicaciones.",
          );
        }

        const data: ProfilePostsResponse =
          await response.json();

        setPosts(data.posts);
      } catch (error) {
        console.error(
          "Error cargando publicaciones públicas:",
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
  }, [user?._id]);

  /**
   * Convierte una publicación del perfil
   * al formato utilizado por PostCard.
   */
  function mapProfilePost(post: ProfilePost): Post {
    return {
      id: post._id,
      authorId: user._id,
      authorModel: "User",
      authorName: user.name ?? "Usuario",
      authorUsername: "",
      authorAvatar: user.avatar?.url ?? "/images/default-avatar.jfif",
      content: post.content,
      images: post.images ?? [],
      createdAt: new Date(post.createdAt).toLocaleDateString(
        "es-CO",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        },
      ),
      likes: post.likesCount ?? 0,
      comments: post.commentsCount ?? 0,
      type: post.type,
      isOwnPost: false,
    };
  }

  return (
    <section className="mt-6">
      {/* Cargando */}
      {loading && (
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando publicaciones...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">
            {error}
          </p>
        </div>
      )}

      {/* Sin publicaciones */}
      {!loading && !error && posts.length === 0 && (
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
          <h3 className="font-semibold text-gray-900">
            Aún no tiene publicaciones
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Cuando publique algo, aparecerá aquí.
          </p>
        </div>
      )}

      {/* Publicaciones */}
      {!loading && !error && posts.length > 0 && (
        <div className="mb-20">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={mapProfilePost(post)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

