"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import PostCard, { Post } from "./PostCard";

interface BackendPost {
  _id: string;

  authorModel: "User" | "Business";

  author?: {
    _id: string;
    name?: string;
    email?: string;
    username?: string;

    avatar?: {
      _id: string;
      url: string;
      publicId: string;
      folder: string;
      format?: string;
      width?: number;
      height?: number;
      size?: number;
      uploadedBy: string;
    };
  };

  business?: {
    _id: string;
    name?: string;

    // Si posteriormente los comercios tienen logo/avatar,
    // podremos agregarlo aquí.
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

interface CurrentUser {
  _id: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3001/api";

const VISITOR_STORAGE_KEY =
  "stafe_visitor_id";

function formatDate(date: string) {
  const createdAt = new Date(date);
  const now = new Date();

  const diff =
    now.getTime() -
    createdAt.getTime();

  const minutes = Math.floor(
    diff / (1000 * 60),
  );

  const hours = Math.floor(
    diff / (1000 * 60 * 60),
  );

  const days = Math.floor(
    diff / (1000 * 60 * 60 * 24),
  );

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

  return createdAt.toLocaleDateString(
    "es-CO",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );
}

function mapPost(
  post: BackendPost,
): Post {
  const authorName =
    post.business?.name ||
    post.author?.name ||
    "Usuario";

  return {
    id: post._id,

    authorId:
      post.author?._id ||
      post.business?._id ||
      "",

    authorModel:
      post.authorModel,

    authorName,

    authorUsername:
      post.author?.username ||
      "",

    authorAvatar:
      post.author?.avatar?.url ??
      "/images/default-avatar.jfif",

    businessId:
      post.business?._id,

    content:
      post.content,

    images:
      post.images ?? [],

    createdAt:
      formatDate(
        post.createdAt,
      ),

    likes:
      post.likesCount ?? 0,

    comments:
      post.commentsCount ?? 0,
  };
}

export default function FeedList() {
  const {
    getToken,
    isLoaded,
    isSignedIn,
  } = useAuth();

  const [posts, setPosts] =
    useState<Post[]>([]);

  const [currentUserId, setCurrentUserId] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  async function loadPosts() {
    try {
      setLoading(true);
      setError(null);

      let userId: string | null =
        null;

      /*
       * =====================================================
       * 1. USUARIO AUTENTICADO
       * =====================================================
       *
       * Si existe una sesión de Clerk,
       * obtenemos el usuario de nuestro backend.
       *
       * En este caso NO utilizamos visitorId.
       */
      if (
        isLoaded &&
        isSignedIn
      ) {
        const token =
          await getToken();

        if (token) {
          const userResponse =
            await fetch(
              `${API_URL}/users/me`,
              {
                method: "GET",

                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },

                cache:
                  "no-store",
              },
            );

          if (
            userResponse.ok
          ) {
            const user: CurrentUser =
              await userResponse.json();

            userId =
              user._id;

            setCurrentUserId(
              user._id,
            );
          }
        }
      }

      /*
       * =====================================================
       * 2. IDENTIDAD DEL VISITANTE
       * =====================================================
       *
       * Solo buscamos visitorId si NO existe
       * un usuario autenticado.
       *
       * Si el visitante nunca se identificó,
       * localStorage devolverá null y el backend
       * lo tratará como anonymous.
       */
      let visitorId:
        | string
        | null = null;

      if (
        isLoaded &&
        !isSignedIn
      ) {
        visitorId =
          localStorage.getItem(
            VISITOR_STORAGE_KEY,
          );
      }

      /*
       * =====================================================
       * 3. HEADERS DEL FEED
       * =====================================================
       *
       * Usuario:
       *   no enviamos X-Visitor-Id.
       *
       * Visitante identificado:
       *   enviamos X-Visitor-Id.
       *
       * Anónimo:
       *   no enviamos ningún header adicional.
       */
      const feedHeaders:
        HeadersInit = {};

      if (visitorId) {
        feedHeaders[
          "X-Visitor-Id"
        ] = visitorId;
      }

      /*
       * =====================================================
       * 4. SOLICITAR FEED
       * =====================================================
       */
      const response =
        await fetch(
          `${API_URL}/posts/feed?limit=10`,
          {
            method: "GET",

            headers:
              feedHeaders,

            cache:
              "no-store",
          },
        );

      if (
        !response.ok
      ) {
        throw new Error(
          "No se pudieron cargar las publicaciones",
        );
      }

      const data: FeedResponse =
        await response.json();

      /*
       * =====================================================
       * 5. MAPEAR PUBLICACIONES
       * =====================================================
       */
      const mappedPosts =
        data.posts.map(
          (post) => {
            const mappedPost =
              mapPost(post);

            return {
              ...mappedPost,

              isOwnPost:
                post.authorModel ===
                  "User" &&
                !!userId &&
                post.author?._id ===
                  userId,
            };
          },
        );

      setPosts(
        mappedPosts,
      );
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
    if (!isLoaded) {
      return;
    }

    loadPosts();
  }, [
    isLoaded,
    isSignedIn,
  ]);

  /*
   * =======================================================
   * LOADING
   * =======================================================
   */
  if (loading) {
    return (
      <section className="divide-y divide-gray-100">
        {[1, 2, 3].map(
          (item) => (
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
          ),
        )}
      </section>
    );
  }

  /*
   * =======================================================
   * ERROR
   * =======================================================
   */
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

  /*
   * =======================================================
   * SIN PUBLICACIONES
   * =======================================================
   */
  if (
    posts.length === 0
  ) {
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

  /*
   * =======================================================
   * FEED
   * =======================================================
   */
  return (
    <section className="divide-y divide-gray-100">
      {posts.map(
        (post) => (
          <PostCard
            key={post.id}
            post={post}
          />
        ),
      )}
    </section>
  );
}