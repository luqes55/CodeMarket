
"use client";

import {
  ArrowLeft,
  Bookmark,
  Heart,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Send,
  Trash2,
} from "lucide-react";
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import PostImageGallery from "@/components/home/PostImageGallery";
import { apiFetch } from "@/lib/api";
import { useVisitor } from "@/components/visitors/VisitorProvider";

export interface PostDetailData {
  _id: string;
  authorModel: "User" | "Business";

  author?: {
    _id: string;
    name?: string;
    avatar?: {
      url: string;
    };
  };

  business?: {
    _id: string;
    name?: string;
  };

  content: string;
  images: string[];
  type: "post" | "promotion" | "event";
  createdAt: string;
  likesCount: number;
  commentsCount: number;
}

interface CommentData {
  _id: string;
  post: string;

  author?: {
    _id: string;
    name?: string;
    avatar?: {
      url: string;
    };
  };

  visitorId?: string;
  visitorName?: string;

  content: string;
  active: boolean;
  createdAt: string;
}

interface PostDetailProps {
  post: PostDetailData;
}

export default function PostDetail({
  post,
}: PostDetailProps) {
  const router = useRouter();

  const { getToken } = useAuth();
  const { user } = useUser();

  const { visitor } = useVisitor();

  const [likesCount, setLikesCount] =
    useState(post.likesCount ?? 0);

  const [commentsCount, setCommentsCount] =
    useState(post.commentsCount ?? 0);

  const [liked, setLiked] =
    useState(false);

  const [likeLoading, setLikeLoading] =
    useState(false);

  const [comments, setComments] =
    useState<CommentData[]>([]);

  const [commentsLoading, setCommentsLoading] =
    useState(true);

  const [commentContent, setCommentContent] =
    useState("");

  const [commentLoading, setCommentLoading] =
    useState(false);

  const [commentError, setCommentError] =
    useState("");

  const [currentUserId, setCurrentUserId] =
    useState<string | null>(null);

  const authorName =
    post.business?.name ||
    post.author?.name ||
    "Usuario";

  const authorAvatar =
    post.author?.avatar?.url ||
    "/images/default-avatar.jfif";

  /*
   * Cargar comentarios y estado del like
   */
  
  useEffect(() => {
    async function loadInteractions() {
      const token = await getToken();

      // =========================
      // Cargar comentarios
      // =========================
      try {
        const commentsResponse =
          await apiFetch<CommentData[]>(
            token,
            `/posts/${post._id}/comments`,
          );

        console.log(
          "Comentarios recibidos:",
          commentsResponse,
        );

        setComments(commentsResponse);
      } catch (error) {
        console.error(
          "Error cargando comentarios:",
          error,
        );
      } finally {
        setCommentsLoading(false);
      }

      // =========================
      // Cargar estado del like
      // =========================
      try {
        const likeResponse =
          await apiFetch<{ liked: boolean }>(
            token,
            `/posts/${post._id}/likes/me`,
          );

        setLiked(likeResponse.liked);
      } catch (error) {
        console.error(
          "Error cargando estado del like:",
          error,
        );
      }

      // =========================
      // Obtener usuario Mongo
      // =========================
      if (token && user) {
        try {
          const currentUser =
            await apiFetch<{
              _id: string;
            }>(token, "/users/me");

          setCurrentUserId(currentUser._id);
        } catch (error) {
          console.error(
            "Error obteniendo usuario actual:",
            error,
          );
        }
      }
    }

    loadInteractions();
  }, [post._id, getToken, user]);

  /*
   * Like
   */
  async function handleLike() {
    if (likeLoading) {
      return;
    }

    try {
      setLikeLoading(true);

      const token = await getToken();

      const response =
        await apiFetch<{ liked: boolean }>(
          token,
          `/posts/${post._id}/likes`,
          {
            method: "POST",
          },
        );

      setLiked(response.liked);

      setLikesCount((current) =>
        response.liked
          ? current + 1
          : Math.max(0, current - 1),
      );
    } catch (error) {
      console.error(
        "Error actualizando like:",
        error,
      );
    } finally {
      setLikeLoading(false);
    }
  }

  /*
   * Crear comentario
   */
  async function handleCreateComment(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const content =
      commentContent.trim();

    if (!content || commentLoading) {
      return;
    }

    try {
      setCommentLoading(true);
      setCommentError("");

      const token = await getToken();

      const newComment =
        await apiFetch<CommentData>(
          token,
          `/posts/${post._id}/comments`,
          {
            method: "POST",
            body: JSON.stringify({
              content,
            }),
          },
        );

      setComments((current) => [
        newComment,
        ...current,
      ]);

      setCommentsCount(
        (current) => current + 1,
      );

      setCommentContent("");
    } catch (error) {
      console.error(
        "Error creando comentario:",
        error,
      );

      setCommentError(
        error instanceof Error
          ? error.message
          : "No se pudo publicar el comentario.",
      );
    } finally {
      setCommentLoading(false);
    }
  }

  /*
   * Eliminar comentario propio
   */
  async function handleDeleteComment(
    commentId: string,
  ) {
    try {
      const token = await getToken();

      await apiFetch(
        token,
        `/posts/${post._id}/comments/${commentId}`,
        {
          method: "DELETE",
        },
      );

      setComments((current) =>
        current.filter(
          (comment) =>
            comment._id !== commentId,
        ),
      );

      setCommentsCount(
        (current) => Math.max(0, current - 1),
      );
    } catch (error) {
      console.error(
        "Error eliminando comentario:",
        error,
      );
    }
  }

  /*
   * Determinar si el comentario pertenece
   * al visitante actual.
   */
  function isOwnComment(
    comment: CommentData,
  ) {
    if (
      visitor &&
      comment.visitorId &&
      comment.visitorId ===
        visitor.visitorId
    ) {
      return true;
    }

    if (
      currentUserId &&
      comment.author?._id &&
      comment.author._id ===
        currentUserId
    ) {
      return true;
    }

    return false;
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center border-b border-gray-100 bg-white/95 px-4 backdrop-blur">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100"
          aria-label="Volver"
        >
          <ArrowLeft size={22} />
        </button>

        <h1 className="ml-3 text-base font-semibold text-gray-900">
          Publicación
        </h1>
      </header>

      {/* Post */}
      <article className="mx-auto w-full max-w-[650px]">
        {/* Author */}
        <div className="flex items-center justify-between px-4 py-4">
          <button
            type="button"
            className="flex items-center gap-3 text-left"
          >
            <img
              src={authorAvatar}
              alt={authorName}
              onError={(event) => {
                event.currentTarget.src =
                  "/images/default-avatar.jfif";
              }}
              className="h-11 w-11 rounded-full border border-gray-200 object-cover"
            />

            <div>
              <p className="font-semibold text-gray-900">
                {authorName}
              </p>

              <p className="text-xs text-gray-500">
                {new Date(
                  post.createdAt,
                ).toLocaleDateString(
                  "es-CO",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  },
                )}
              </p>
            </div>
          </button>

          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100"
            aria-label="Más opciones"
          >
            <MoreHorizontal size={21} />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 pb-4">
          <p className="whitespace-pre-wrap text-[15px] leading-6 text-gray-900">
            {post.content}
          </p>
        </div>

        {/* Images */}
        {post.images?.length > 0 && (
          <PostImageGallery
            images={post.images}
            authorName={authorName}
          />
        )}

        {/* Actions */}
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-2 transition ${
                liked
                  ? "text-red-500"
                  : "text-gray-700"
              }`}
            >
              <Heart
                size={22}
                fill={
                  liked
                    ? "currentColor"
                    : "none"
                }
              />

              <span className="text-sm">
                {likesCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                document
                  .getElementById(
                    "comments-section",
                  )
                  ?.scrollIntoView({
                    behavior: "smooth",
                  });
              }}
              className="flex items-center gap-2 text-gray-700"
            >
              <MessageCircle size={22} />

              <span className="text-sm">
                {commentsCount}
              </span>
            </button>
          </div>

          <button
            type="button"
            className="text-gray-700"
            aria-label="Guardar publicación"
          >
            <Bookmark size={22} />
          </button>
        </div>

        {/* Comments */}
        <section
          id="comments-section"
          className="px-4 py-5 mb-20"
        >
          <h2 className="text-base font-semibold text-gray-900">
            Comentarios
          </h2>

          {/* Crear comentario */}
          <form
            onSubmit={handleCreateComment}
            className="mt-4 flex items-start gap-3"
          >
            <img
              src={
                user?.imageUrl ||
                "/images/default-avatar.jfif"
              }
              alt={
                user?.fullName ||
                visitor?.displayName ||
                "Visitante"
              }
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />

            <div className="flex min-w-0 flex-1 items-end gap-2">
              <textarea
                value={commentContent}
                onChange={(event) => {
                  setCommentContent(
                    event.target.value,
                  );
                  setCommentError("");
                }}
                placeholder={
                  user
                    ? "Escribe un comentario..."
                    : visitor
                      ? "Escribe un comentario..."
                      : "Escribe un comentario..."
                }
                rows={2}
                maxLength={1000}
                disabled={commentLoading}
                className="min-h-[44px] flex-1 resize-none rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#f15a24] focus:bg-white disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={
                  commentLoading ||
                  !commentContent.trim()
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f15a24] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Publicar comentario"
              >
                {commentLoading ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={17} />
                )}
              </button>
            </div>
          </form>

          {commentError && (
            <p className="mt-2 text-sm text-red-500">
              {commentError}
            </p>
          )}

          {/* Lista */}
          <div className="mt-6">
            {commentsLoading ? (
              <div className="py-8 text-center">
                <Loader2
                  size={20}
                  className="mx-auto animate-spin text-gray-400"
                />
              </div>
            ) : comments.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-5 text-center">
                <p className="text-sm text-gray-500">
                  Sé el primero en comentar.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {comments.map(
                  (comment) => {
                    const name =
                      comment.author?.name ||
                      comment.visitorName ||
                      "Visitante";

                    const avatar =
                      comment.author
                        ?.avatar?.url ||
                      "/images/default-avatar.jfif";

                    return (
                      <div
                        key={comment._id}
                        className="flex gap-3"
                      >
                        <img
                          src={avatar}
                          alt={name}
                          onError={(
                            event,
                          ) => {
                            event.currentTarget.src =
                              "/images/default-avatar.jfif";
                          }}
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-gray-900">
                                {name}
                              </p>

                              <p className="mt-0.5 whitespace-pre-wrap break-words text-sm leading-5 text-gray-700">
                                {
                                  comment.content
                                }
                              </p>
                            </div>

                            {isOwnComment(
                              comment,
                            ) && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteComment(
                                    comment._id,
                                  )
                                }
                                className="shrink-0 text-gray-400 transition hover:text-red-500"
                                aria-label="Eliminar comentario"
                              >
                                <Trash2
                                  size={16}
                                />
                              </button>
                            )}
                          </div>

                          <p className="mt-1 text-xs text-gray-400">
                            {new Date(
                              comment.createdAt,
                            ).toLocaleDateString(
                              "es-CO",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            )}
          </div>
        </section>
      </article>
    </main>
  );
}
