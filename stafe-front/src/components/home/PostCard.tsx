
"use client";

import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
} from "lucide-react";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import PostImageGallery from "./PostImageGallery";
import { apiFetch } from "@/lib/api";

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

  // Solo aplica cuando type === "promotion"
  type?: "post" | "promotion" | "event";
  promotionEndsAt?: string;
}

interface PostCardProps {
  post: Post;
}

export default function PostCard({
  post,
}: PostCardProps) {
  const router = useRouter();

  const { isSignedIn, getToken } = useAuth();

  const [saved, setSaved] = useState(false);
  const [saveLoading, setSaveLoading] =
    useState(false);

  /*
   * Cargar estado de publicación guardada
   *
   * Solo se consulta para usuarios autenticados.
   */
  useEffect(() => {
    if (!isSignedIn) {
      setSaved(false);
      return;
    }

    async function loadSavedState() {
      try {
        const token = await getToken();

        const response =
          await apiFetch<{ saved: boolean }>(
            token,
            `/posts/${post.id}/saved/me`,
          );

        setSaved(response.saved);
      } catch (error) {
        console.error(
          "Error consultando publicación guardada:",
          error,
        );
      }
    }

    loadSavedState();
  }, [
    isSignedIn,
    getToken,
    post.id,
  ]);

  /*
   * Guardar / quitar publicación
   */
  async function handleSave() {
    if (!isSignedIn || saveLoading) {
      return;
    }

    try {
      setSaveLoading(true);

      const token = await getToken();

      const response =
        await apiFetch<{ saved: boolean }>(
          token,
          `/posts/${post.id}/saved`,
          {
            method: "POST",
          },
        );

      setSaved(response.saved);
    } catch (error) {
      console.error(
        "Error guardando publicación:",
        error,
      );
    } finally {
      setSaveLoading(false);
    }
  }

  function handleProfileClick() {
    if (post.authorModel === "User") {
      if (post.isOwnPost) {
        router.push("/perfil");
        return;
      }

      if (post.authorName) {
        router.push(
          `/usuario/${post.authorName}`,
        );
      }

      return;
    }

    if (
      post.authorModel === "Business" &&
      post.businessId
    ) {
      router.push(
        `/comercios/${post.businessId}`,
      );
    }
  }

  function handlePostClick() {
    router.push(`/post/${post.id}`);
  }

  const isPromotion =
    post.type === "promotion";

  return (
    <article className="border-b border-gray-100 bg-white">
      {/* Encabezado */}
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={handleProfileClick}
            className="shrink-0"
            aria-label={`Ver perfil de ${post.authorName}`}
          >
            <img
              src={
                post.authorAvatar ||
                "/images/default-avatar.jfif"
              }
              alt={post.authorName}
              onError={(event) => {
                event.currentTarget.src =
                  "/images/default-avatar.jfif";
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
              {post.authorName}
            </button>

            <div className="mt-0.5 flex items-center gap-2">
              <p className="text-[13px] text-gray-500">
                {post.createdAt}
              </p>

              {isPromotion && (
                <>
                  <span className="text-gray-300">
                    •
                  </span>

                  <span className="text-[12px] font-medium text-[#f15a24]">
                    Promoción
                  </span>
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

      {/* Fecha de promoción */}
      {isPromotion &&
        post.promotionEndsAt && (
          <div className="px-4 pb-4">
            <div className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-[#f15a24]">
              <span className="font-medium">
                Promoción válida hasta:
              </span>{" "}
              {new Date(
                post.promotionEndsAt,
              ).toLocaleDateString(
                "es-CO",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                },
              )}
            </div>
          </div>
        )}

      {/* Galería */}
      {post.images.length > 0 && (
        <div onClick={handlePostClick}>
          <PostImageGallery
            images={post.images}
            authorName={post.authorName}
          />
        </div>
      )}

      {/* Acciones */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-5">
          {/* Like */}
          <button
            type="button"
            className="flex items-center gap-1.5 text-gray-700 transition hover:text-red-500"
            aria-label="Me gusta"
          >
            <Heart
              size={22}
              strokeWidth={1.8}
            />

            <span className="text-sm">
              {post.likes}
            </span>
          </button>

          {/* Comentarios */}
          <button
            type="button"
            onClick={handlePostClick}
            className="flex items-center gap-1.5 text-gray-700 transition hover:text-gray-900"
            aria-label="Comentarios"
          >
            <MessageCircle
              size={22}
              strokeWidth={1.8}
            />

            <span className="text-sm">
              {post.comments}
            </span>
          </button>
        </div>

        {/* Guardar
            Solo aparece para usuarios autenticados */}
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
            }`}
          >
            <Bookmark
              size={22}
              strokeWidth={1.8}
              fill={
                saved
                  ? "currentColor"
                  : "none"
              }
            />
          </button>
        )}
      </div>
    </article>
  );
}
