
"use client";

import { useEffect, useState } from "react";
import PostCard, { Post } from "./PostCard";

interface BackendPost {
  _id: string;

  authorModel: "User" | "Business";

  author?: {
    _id: string;
    name?: string;
    email?: string;
  };

  business?: {
    _id: string;
    name?: string;
  };

  type: "post" | "promotion" | "event";

  content: string;

  images: string[];

  likesCount: number;

  commentsCount: number;

  createdAt: string;
}

interface FeedResponse {
  posts: BackendPost[];
  nextCursor: string | null;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

function formatDate(date: string) {
  const createdAt = new Date(date);
  const now = new Date();

  const diff = now.getTime() - createdAt.getTime();

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) {
    return "ahora";
  }

  if (minutes < 60) {
    return `hace ${minutes} min`;
  }

  if (hours < 24) {
    return `hace ${hours} h`;
  }

  if (days < 30) {
    return `hace ${days} días`;
  }

  return createdAt.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function mapPost(post: BackendPost): Post {
  const name =
    post.business?.name ||
    post.author?.name ||
    "Usuario";

  return {
    id: post._id,

    businessName: name,

    businessAvatar:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=200&q=80",

    createdAt: formatDate(post.createdAt),

    content: post.content,

    image:
      post.images?.[0] ||
      "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1200&q=85",

    likes: post.likesCount ?? 0,

    comments: post.commentsCount ?? 0,
  };
}

export default function FeedList() {
  const [posts, setPosts] = useState<Post[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  async function loadPosts() {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_URL}/posts/feed?limit=10`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      if (!response.ok) {
        throw new Error(
          "No se pudieron cargar las publicaciones",
        );
      }

      const data: FeedResponse = await response.json();

      setPosts(data.posts.map(mapPost));
    } catch (err) {
      console.error(
        "Error cargando publicaciones:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las publicaciones",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  if (loading) {
    return (
      <section className="divide-y divide-gray-100">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="animate-pulse bg-white p-4"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-gray-200" />

              <div className="space-y-2">
                <div className="h-4 w-32 rounded bg-gray-200" />
                <div className="h-3 w-20 rounded bg-gray-200" />
              </div>
            </div>

            <div className="mb-4 h-16 rounded bg-gray-200" />

            <div className="aspect-[4/3] w-full rounded bg-gray-200" />
          </div>
        ))}
      </section>
    );
  }

  if (error) {
    return (
      <section className="p-8 text-center">
        <p className="text-sm text-gray-500">
          {error}
        </p>

        <button
          type="button"
          onClick={loadPosts}
          className="mt-3 text-sm font-medium text-[#f15a24]"
        >
          Intentar nuevamente
        </button>
      </section>
    );
  }

  if (posts.length === 0) {
    return (
      <section className="p-8 text-center">
        <p className="text-gray-500">
          Todavía no hay publicaciones.
        </p>

        <p className="mt-1 text-sm text-gray-400">
          ¡Sé el primero en compartir algo!
        </p>
      </section>
    );
  }

  return (
    <section className="divide-y divide-gray-100">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
        />
      ))}
    </section>
  );
}
