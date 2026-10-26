
"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

import OfferingCard from "./OfferingCard";
import PostCard, { Post } from "./PostCard";
import { apiFetch } from "@/lib/api";

interface BackendImage {
  url?: string;
}

type ImageValue = BackendImage | string | null;

interface BackendAuthor {
  _id: string;
  name?: string;
  email?: string;
  username?: string;
  avatar?: ImageValue;
  image?: ImageValue;
  coverImage?: ImageValue;
}

interface BackendBusiness {
  _id: string;
  name?: string;
  logo?: ImageValue;
  image?: ImageValue;
  coverImage?: ImageValue;
  active?: boolean;
}

interface BackendPost {
  _id: string;
  authorModel: "User" | "Business";
  author?: BackendAuthor | null;
  business?: BackendBusiness | null;
  type: "post" | "promotion" | "event";
  content: string;
  images: string[];
  likesCount: number;
  commentsCount: number;
  promotionEndsAt?: string;
  createdAt: string;
}

interface BackendOffering {
  _id: string;
  type:
    | "PRODUCT"
    | "MENU_ITEM"
    | "SERVICE"
    | "ROOM"
    | "EXPERIENCE";
  name: string;
  description?: string;
  price?: number | null;
  images?: string[];
  createdAt: string;
  business?: {
    _id: string;
    name?: string;
    logo?: string;
    image?: string;
    coverImage?: string;
    active?: boolean;
  } | null;
}

type FeedItem =
  | {
      kind: "post";
      date: number;
      post: Post;
    }
  | {
      kind: "offering";
      date: number;
      offering: BackendOffering;
    };

interface FeedResponse {
  posts: BackendPost[];
  nextCursor: string | null;
}

interface CurrentUser {
  _id: string;
}

const DEFAULT_AVATAR = "/images/default-avatar.jfif";
const VISITOR_STORAGE_KEY = "stafe_visitor_id";

function getImageUrl(image?: ImageValue): string {
  if (typeof image === "string") {
    return image.trim();
  }

  if (image && typeof image.url === "string") {
    return image.url.trim();
  }

  return "";
}

function formatDate(date: string): string {
  const createdAt = new Date(date);

  if (Number.isNaN(createdAt.getTime())) {
    return "";
  }

  const diff = Math.max(0, Date.now() - createdAt.getTime());

  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);

  if (minutes < 1) return "ahora";
  if (minutes < 60) return `hace ${minutes} min`;
  if (hours < 24) return `hace ${hours} h`;
  if (days < 30) return `hace ${days} días`;

  return createdAt.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function mapPost(post: BackendPost): Post {
  const isBusinessPost = post.authorModel === "Business";

  const authorId = isBusinessPost
    ? post.business?._id || post.author?._id || ""
    : post.author?._id || "";

  const authorName = isBusinessPost
    ? post.business?.name || post.author?.name || "Negocio"
    : post.author?.name || "Usuario";

  // Para negocios, el logo es la imagen principal del avatar.
  // La portada solo se utiliza si no hay logo.
  const businessAvatar = isBusinessPost
    ? getImageUrl(post.business?.logo) ||
      getImageUrl(post.business?.image) ||
      getImageUrl(post.author?.image) ||
      getImageUrl(post.business?.coverImage) ||
      getImageUrl(post.author?.coverImage)
    : "";

  // Para usuarios, se prioriza su avatar de perfil.
  const userAvatar = !isBusinessPost
    ? getImageUrl(post.author?.avatar) ||
      getImageUrl(post.author?.image)
    : "";

  const authorAvatar = isBusinessPost
    ? businessAvatar
    : userAvatar;

  return {
    id: post._id,
    authorId,
    authorModel: post.authorModel,
    authorName,
    authorUsername: post.author?.username || "",
    authorAvatar: authorAvatar || DEFAULT_AVATAR,
    businessId: isBusinessPost
      ? post.business?._id || post.author?._id
      : post.business?._id,
    content: post.content,
    images: Array.isArray(post.images) ? post.images : [],
    createdAt: formatDate(post.createdAt),
    likes: post.likesCount ?? 0,
    comments: post.commentsCount ?? 0,
    type: post.type,
    promotionEndsAt: post.promotionEndsAt,
  };
}

export default function FeedList() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    if (!isLoaded) return;

    try {
      setLoading(true);
      setError(null);

      let userId: string | null = null;
      let token: string | null = null;

      if (isSignedIn) {
        token = await getToken();

        if (token) {
          const user = await apiFetch<CurrentUser>(
            token,
            "/users/me",
          );

          userId = user._id;
        }
      }

      // El visitante se identifica únicamente si no inició sesión.
      let visitorId: string | null = null;

      if (!isSignedIn && typeof window !== "undefined") {
        visitorId = localStorage.getItem(VISITOR_STORAGE_KEY);
      }

      const feedHeaders: HeadersInit = {};

      if (visitorId) {
        feedHeaders["X-Visitor-Id"] = visitorId;
      }

      const postResponse = await apiFetch<FeedResponse>(
        token,
        "/posts/feed?limit=10",
        {
          method: "GET",
          headers: feedHeaders,
        },
      );

      const backendPosts = Array.isArray(postResponse.posts)
        ? postResponse.posts
        : [];

      if (process.env.NODE_ENV === "development") {
        console.debug(
          "Imágenes recibidas en el feed:",
          backendPosts.map((post) => ({
            postId: post._id,
            authorModel: post.authorModel,
            authorName: post.author?.name,
            authorAvatar: post.author?.avatar,
            authorImage: post.author?.image,
            businessName: post.business?.name,
            businessLogo: post.business?.logo,
            businessImage: post.business?.image,
            businessCoverImage: post.business?.coverImage,
            mappedAvatar: mapPost(post).authorAvatar,
          })),
        );
      }

      const postItems: FeedItem[] = backendPosts.map(
        (backendPost) => {
          const post = mapPost(backendPost);

          post.isOwnPost =
            backendPost.authorModel === "User" &&
            !!userId &&
            backendPost.author?._id === userId;

          const timestamp = new Date(
            backendPost.createdAt,
          ).getTime();

          return {
            kind: "post",
            date: Number.isFinite(timestamp) ? timestamp : 0,
            post,
          };
        },
      );

      // Una falla al consultar ofertas no oculta las publicaciones.
      let offerings: BackendOffering[] = [];

      try {
        offerings = await apiFetch<BackendOffering[]>(
          token,
          "/offerings/feed?limit=10",
          {
            method: "GET",
            headers: feedHeaders,
          },
        );
      } catch (offeringError) {
        console.error(
          "No se pudieron cargar las ofertas comerciales:",
          offeringError,
        );
      }

      const offeringItems: FeedItem[] = (
        Array.isArray(offerings) ? offerings : []
      )
        .filter(
          (offering) =>
            !!offering._id &&
            !!offering.name &&
            !!offering.business?._id &&
            offering.business.active !== false,
        )
        .map((offering) => {
          const timestamp = new Date(
            offering.createdAt,
          ).getTime();

          return {
            kind: "offering" as const,
            date: Number.isFinite(timestamp) ? timestamp : 0,
            offering,
          };
        });

      // Unifica publicaciones y ofertas, ordenándolas por fecha.
      const combinedItems: FeedItem[] = [
        ...postItems,
        ...offeringItems,
      ].sort((a, b) => b.date - a.date);

      setItems(combinedItems);
    } catch (err) {
      console.error("Error cargando el feed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el feed.",
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, isLoaded, isSignedIn]);

  useEffect(() => {
    if (isLoaded) {
      void loadPosts();
    }
  }, [isLoaded, isSignedIn, loadPosts]);

  if (!isLoaded || loading) {
    return (
      <section
        className="divide-y divide-gray-100"
        aria-label="Cargando feed"
      >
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
        <p className="text-sm text-gray-500">{error}</p>

        <button
          type="button"
          onClick={() => void loadPosts()}
          className="mt-3 text-sm font-medium text-[#f15a24]"
        >
          Intentar nuevamente
        </button>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="p-8 text-center">
        <p className="text-gray-500">
          Todavía no hay contenido para mostrar.
        </p>

        <p className="mt-1 text-sm text-gray-400">
          ¡Sé el primero en compartir algo!
        </p>
      </section>
    );
  }

  return (
    <section className="divide-y divide-gray-100">
      {items.map((item) => {
        if (item.kind === "post") {
          return (
            <PostCard
              key={`post-${item.post.id}`}
              post={item.post}
            />
          );
        }

        return (
          <OfferingCard
            key={`offering-${item.offering._id}`}
            offering={item.offering}
          />
        );
      })}
    </section>
  );
}
