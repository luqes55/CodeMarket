
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

import { apiFetch } from "@/lib/api";
import PostCard, {
  Post,
} from "../home/PostCard";

interface SavedPostAuthor {
  _id: string;
  name?: string;
  email?: string;
  avatar?: {
    url?: string;
  };
}

interface SavedPostBusiness {
  _id: string;
  name?: string;
  avatar?: {
    url?: string;
  };
  logo?: {
    url?: string;
  };
}

interface SavedPostData {
  _id: string;
  post: {
    _id: string;
    author: SavedPostAuthor;
    authorModel: "User" | "Business";
    business?: SavedPostBusiness;
    content: string;
    images: string[];
    type: "post" | "promotion" | "event";
    createdAt: string;
    likesCount?: number;
    commentsCount?: number;
    promotionEndsAt?: string;
  };
  createdAt: string;
}

export default function ProfileSavedPosts() {
  const { getToken } = useAuth();

  const [savedPosts, setSavedPosts] =
    useState<SavedPostData[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    async function loadSavedPosts() {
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
          await apiFetch<SavedPostData[]>(
            token,
            "/users/me/saved-posts",
          );

        setSavedPosts(response);
      } catch (error) {
        console.error(
          "Error cargando publicaciones guardadas:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las publicaciones guardadas.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadSavedPosts();
  }, [getToken]);

  function mapPost(
    savedPost: SavedPostData,
  ): Post {
    const post = savedPost.post;

    const authorName =
      post.author?.name ||
      post.business?.name ||
      "Usuario";

    const authorAvatar =
      post.author?.avatar?.url ||
      post.business?.avatar?.url ||
      post.business?.logo?.url ||
      "";

    return {
      id: post._id,

      authorId:
        post.author?._id ||
        post.business?._id ||
        "",

      authorModel:
        post.authorModel,

      authorName,

      authorUsername: "",

      authorAvatar,

      businessId:
        post.business?._id,

      content: post.content,

      images: post.images ?? [],

      createdAt: new Date(
        post.createdAt,
      ).toLocaleDateString("es-CO", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),

      likes:
        post.likesCount ?? 0,

      comments:
        post.commentsCount ?? 0,

      type: post.type,

      promotionEndsAt:
        post.promotionEndsAt,

      isOwnPost: false,
    };
  }

  return (
    <section className="mt-6">
      {loading && (
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando publicaciones guardadas...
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

      {!loading &&
        !error &&
        savedPosts.length === 0 && (
          <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
            <h3 className="font-semibold text-gray-900">
              No tienes publicaciones guardadas
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Cuando guardes una publicación,
              aparecerá aquí.
            </p>
          </div>
        )}

      {!loading &&
        !error &&
        savedPosts.length > 0 && (
          <div className="mb-20">
            {savedPosts.map((savedPost) => (
              <PostCard
                key={savedPost._id}
                post={mapPost(savedPost)}
              />
            ))}
          </div>
        )}
    </section>
  );
}
