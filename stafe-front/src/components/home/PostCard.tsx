"use client";

import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
} from "lucide-react";

import { useRouter } from "next/navigation";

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
}

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {

  const router = useRouter();

  function handleProfileClick() {
    if (post.authorModel === "User") {
      if (post.isOwnPost) {
        router.push("/perfil");
        return;
      }

      if (post.authorName) {
        router.push(`/usuario/${post.authorName}`);
      }

      return;
    }

    if (post.authorModel === "Business" && post.businessId) {
      router.push(`/comercios/${post.businessId}`);
    }
  }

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
              src={post.authorAvatar}
              alt={post.authorName}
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

            <p className="mt-0.5 text-[13px] text-gray-500">
              {post.createdAt}
            </p>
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
        <div className="px-4 pb-4">
          <p className="whitespace-pre-wrap text-[15px] leading-6 text-gray-900">
            {post.content}
          </p>
        </div>
      )}

      {/* Imagen */}
      {post.images.length > 0 && (
        <div className="overflow-hidden border-y border-gray-100 bg-gray-100">
          <img
            src={post.images[0]}
            alt={`Imagen de la publicación de ${post.authorName}`}
            className="block max-h-[600px] w-full object-cover"
          />
        </div>
      )}

      {/* Acciones */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-5">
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

          <button
            type="button"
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

        <button
          type="button"
          aria-label="Guardar publicación"
          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 hover:text-[#f15a24]"
        >
          <Bookmark
            size={22}
            strokeWidth={1.8}
          />
        </button>
      </div>
    </article>
  );
}