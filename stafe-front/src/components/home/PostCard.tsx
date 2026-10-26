
"use client";

import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Store,
} from "lucide-react";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import PostImageGallery from "./PostImageGallery";
import { apiFetch } from "@/lib/api";
import { useVisitor } from "@/components/visitors/VisitorProvider";

const DEFAULT_AVATAR = "/images/default-avatar.jfif";

export interface Post {
  id: string;
  authorId: string;
  authorModel: "User" | "Business";
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  businessId?: string;
  content: string;
  images: string[];
  createdAt: string;
  likes: number;
  comments: number;
  isOwnPost?: boolean;
  type?: "post" | "promotion" | "event";
  promotionEndsAt?: string;
}

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const router = useRouter();
  const { isSignedIn, getToken } = useAuth();
  const { visitor, loading: visitorLoading } = useVisitor();

  const [saved, setSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [likeLoading, setLikeLoading] = useState(false);

  const isBusinessPost = post.authorModel === "Business";

  const displayName =
    post.authorName?.trim() ||
    (isBusinessPost ? "Negocio" : "Usuario");

  const displayAvatar =
    typeof post.authorAvatar === "string" &&
    post.authorAvatar.trim()
      ? post.authorAvatar.trim()
      : DEFAULT_AVATAR;

  const isPromotion = post.type === "promotion";

  // Sincronizar el contador cuando cambie la publicación.
  useEffect(() => {
    setLikeCount(post.likes);
  }, [post.id, post.likes]);

  // Consultar si el usuario guardó la publicación.
  useEffect(() => {
    let cancelled = false;

    if (!isSignedIn) {
      setSaved(false);
      return;
    }

    async function loadSavedState() {
      try {
        const token = await getToken();

        if (!token || cancelled) return;

        const response = await apiFetch<{ saved: boolean }>(
          token,
          `/posts/${post.id}/saved/me`,
        );

        if (!cancelled) {
          setSaved(response.saved);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Error consultando publicación guardada:",
            error,
          );
        }
      }
    }

    void loadSavedState();

    return () => {
      cancelled = true;
    };
  }, [isSignedIn, getToken, post.id]);

  // Consultar si el usuario o visitante ya reaccionó.
  useEffect(() => {
    let cancelled = false;

    if (visitorLoading) return;

    async function loadLikeState() {
      try {
        const token = isSignedIn ? await getToken() : null;

        if (cancelled) return;

        const response = await apiFetch<{ liked: boolean }>(
          token,
          `/posts/${post.id}/likes/me`,
        );

        if (!cancelled) {
          setLiked(response.liked);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Error consultando estado del like:",
            error,
          );
        }
      }
    }

    void loadLikeState();

    return () => {
      cancelled = true;
    };
  }, [
    post.id,
    isSignedIn,
    getToken,
    visitorLoading,
    visitor?.visitorId,
  ]);

  // Guardar o quitar de guardados.
  async function handleSave() {
    if (!isSignedIn || saveLoading) return;

    try {
      setSaveLoading(true);

      const token = await getToken();

      if (!token) return;

      const response = await apiFetch<{ saved: boolean }>(
        token,
        `/posts/${post.id}/saved`,
        { method: "POST" },
      );

      setSaved(response.saved);
    } catch (error) {
      console.error("Error guardando publicación:", error);
    } finally {
      setSaveLoading(false);
    }
  }

  // Dar o quitar "Me encanta".
  async function handleLike() {
    if (likeLoading) return;

    try {
      setLikeLoading(true);

      const token = isSignedIn ? await getToken() : null;

      const response = await apiFetch<{ liked: boolean }>(
        token,
        `/posts/${post.id}/likes`,
        { method: "POST" },
      );

      setLiked(response.liked);

      setLikeCount((current) =>
        response.liked
          ? current + 1
          : Math.max(0, current - 1),
      );
    } catch (error) {
      console.error(
        "Error reaccionando a la publicación:",
        error,
      );
    } finally {
      setLikeLoading(false);
    }
  }

  // Abrir el perfil del usuario o negocio.
  function handleProfileClick() {
    if (isBusinessPost) {
      const businessId = post.businessId || post.authorId;

      if (businessId) {
        router.push(`/comercios/${businessId}`);
      }

      return;
    }

    if (post.isOwnPost) {
      router.push("/perfil");
      return;
    }

    if (post.authorUsername) {
      router.push(`/usuario/${post.authorUsername}`);
      return;
    }

    if (post.authorId) {
      router.push(`/usuario/${post.authorId}`);
    }
  }

  function handlePostClick() {
    router.push(`/post/${post.id}`);
  }

  return (
    <article className="border-b border-gray-100 bg-white">
      {/* Encabezado: usuario o negocio */}
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={handleProfileClick}
            className="shrink-0"
            aria-label={`Ver perfil de ${displayName}`}
          >
            <img
              src={displayAvatar}
              alt={`Foto de ${displayName}`}
              onError={(event) => {
                const image = event.currentTarget;

                if (!image.src.endsWith(DEFAULT_AVATAR)) {
                  image.onerror = null;
                  image.src = DEFAULT_AVATAR;
                }
              }}
              className="h-11 w-11 rounded-full border border-gray-200 object-cover"
            />
          </button>

          <div className="min-w-0">
            <button
              type="button"
              onClick={handleProfileClick}
              className="block max-w-full truncate text-left text-[15px] font-semibold text-gray-900 hover:underline"
            >
              {displayName}
            </button>

            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              {isBusinessPost && (
                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                  <Store size={13} />
                  Negocio
                </span>
              )}

              {isBusinessPost && (
                <span className="text-gray-300">·</span>
              )}

              <p className="text-[13px] text-gray-500">
                {post.createdAt}
              </p>

              {isPromotion && (
                <>
                  <span className="text-gray-300">·</span>

                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-[#f15a24]">
                    Promoción
                  </span>

                  {post.promotionEndsAt && (
                    <span className="text-[11px] text-gray-400">
                      Hasta{" "}
                      {new Date(
                        post.promotionEndsAt,
                      ).toLocaleDateString("es-CO", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Más opciones"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100"
        >
          <MoreHorizontal size={21} />
        </button>
      </div>

      {/* Contenido */}
      {post.content && (
        <button
          type="button"
          onClick={handlePostClick}
          className="block w-full px-4 pb-4 text-left"
        >
          <p className="whitespace-pre-wrap text-[15px] leading-6 text-gray-900">
            {post.content}
          </p>
        </button>
      )}

      {/* Galería de imágenes */}
      {post.images.length > 0 && (
        <div onClick={handlePostClick}>
          <PostImageGallery
            images={post.images}
            authorName={displayName}
          />
        </div>
      )}

      {/* Acciones */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={handleLike}
            disabled={likeLoading}
            aria-label={
              liked ? "Quitar me encanta" : "Me encanta"
            }
            className={`flex items-center gap-1.5 transition ${
              liked
                ? "text-red-500"
                : "text-gray-700 hover:text-red-500"
            } ${likeLoading ? "opacity-60" : ""}`}
          >
            <Heart
              size={22}
              strokeWidth={1.8}
              fill={liked ? "currentColor" : "none"}
            />
            <span className="text-sm">{likeCount}</span>
          </button>

          <button
            type="button"
            onClick={handlePostClick}
            className="flex items-center gap-1.5 text-gray-700 transition hover:text-gray-900"
            aria-label="Comentarios"
          >
            <MessageCircle size={22} strokeWidth={1.8} />
            <span className="text-sm">{post.comments}</span>
          </button>
        </div>

        {isSignedIn && (
          <button
            type="button"
            onClick={handleSave}
            disabled={saveLoading}
            aria-label={
              saved
                ? "Quitar de guardados"
                : "Guardar publicación"
            }
            className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
              saved
                ? "text-[#f15a24]"
                : "text-gray-700 hover:bg-gray-100 hover:text-[#f15a24]"
            } ${saveLoading ? "opacity-60" : ""}`}
          >
            <Bookmark
              size={22}
              strokeWidth={1.8}
              fill={saved ? "currentColor" : "none"}
            />
          </button>
        )}
      </div>
    </article>
  );
}
