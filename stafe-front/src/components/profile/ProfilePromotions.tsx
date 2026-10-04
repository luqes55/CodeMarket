
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

import { apiFetch } from "@/lib/api";

interface ProfilePromotion {
  _id: string;
  content: string;
  type: "post" | "promotion" | "event";
  images: string[];
  createdAt: string;
  promotionEndsAt?: string;
  active: boolean;
  likesCount?: number;
  commentsCount?: number;
}

interface ProfilePostsResponse {
  posts: ProfilePromotion[];
  nextCursor: string | null;
}

export default function ProfilePromotions() {
  const { getToken } = useAuth();

  const [promotions, setPromotions] = useState<
    ProfilePromotion[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reactivatingId, setReactivatingId] =
    useState<string | null>(null);

  const [newDates, setNewDates] = useState<
    Record<string, string>
  >({});

  async function loadPromotions() {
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
          "/posts/me",
        );

      const onlyPromotions = response.posts.filter(
        (post) => post.type === "promotion",
      );

      setPromotions(onlyPromotions);
    } catch (error) {
      console.error(
        "Error cargando promociones:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar las promociones.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPromotions();
  }, [getToken]);

  function isExpired(
    promotion: ProfilePromotion,
  ) {
    if (!promotion.promotionEndsAt) {
      return false;
    }

    return (
      !promotion.active ||
      new Date(promotion.promotionEndsAt) <=
        new Date()
    );
  }

  function formatDate(date?: string) {
    if (!date) return "Sin fecha";

    return new Date(date).toLocaleDateString(
      "es-CO",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      },
    );
  }

  function getMinDate() {
    const tomorrow = new Date();

    tomorrow.setDate(tomorrow.getDate() + 1);

    return tomorrow
      .toISOString()
      .split("T")[0];
  }

  async function reactivatePromotion(
    promotionId: string,
  ) {
    const selectedDate =
      newDates[promotionId];

    if (!selectedDate) {
      return;
    }

    try {
      setReactivatingId(promotionId);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const newEndDate = new Date(
        `${selectedDate}T23:59:59`,
      ).toISOString();

      await apiFetch(
        token,
        `/posts/${promotionId}/reactivate`,
        {
          method: "POST",
          body: JSON.stringify({
            promotionEndsAt: newEndDate,
          }),
        },
      );

      setNewDates((current) => {
        const updated = {
          ...current,
        };

        delete updated[promotionId];

        return updated;
      });

      await loadPromotions();
    } catch (error) {
      console.error(
        "Error reactivando promoción:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "No se pudo reactivar la promoción.",
      );
    } finally {
      setReactivatingId(null);
    }
  }

  return (
    <section className="mt-6">
      {loading && (
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Cargando promociones...
          </p>
        </div>
      )}

      {error && !loading && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-600">
            {error}
          </p>
        </div>
      )}

      {!loading &&
        !error &&
        promotions.length === 0 && (
          <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
            <h3 className="font-semibold text-gray-900">
              No tienes promociones
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Cuando publiques una promoción,
              aparecerá aquí.
            </p>
          </div>
        )}

      {!loading &&
        promotions.length > 0 && (
          <div className="mb-20 space-y-4">
            {promotions.map((promotion) => {
              const expired =
                isExpired(promotion);

              return (
                <article
                  key={promotion._id}
                  className="rounded-2xl border bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          expired
                            ? "bg-gray-100 text-gray-600"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {expired
                          ? "Promoción vencida"
                          : "Promoción activa"}
                      </span>

                      <p className="mt-3 whitespace-pre-wrap text-sm text-gray-800">
                        {promotion.content}
                      </p>
                    </div>
                  </div>

                  {promotion.images.length > 0 && (
                    <div className="mt-4 flex gap-2 overflow-x-auto">
                      {promotion.images.map(
                        (image, index) => (
                          <img
                            key={`${promotion._id}-${index}`}
                            src={image}
                            alt={`Imagen de promoción ${
                              index + 1
                            }`}
                            className="h-24 w-24 shrink-0 rounded-xl object-cover"
                          />
                        ),
                      )}
                    </div>
                  )}

                  <div className="mt-4 border-t pt-4">
                    <p className="text-xs text-gray-500">
                      {expired
                        ? "Finalizó el"
                        : "Válida hasta"}{" "}
                      <span className="font-medium text-gray-700">
                        {formatDate(
                          promotion.promotionEndsAt,
                        )}
                      </span>
                    </p>
                  </div>

                  {expired && (
                    <div className="mt-4 rounded-xl bg-gray-50 p-4">
                      <p className="text-sm font-medium text-gray-800">
                        Reactivar promoción
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Selecciona una nueva fecha de
                        finalización.
                      </p>

                      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="flex-1">
                          <label
                            htmlFor={`date-${promotion._id}`}
                            className="mb-1 block text-xs font-medium text-gray-600"
                          >
                            Nueva fecha
                          </label>

                          <input
                            id={`date-${promotion._id}`}
                            type="date"
                            min={getMinDate()}
                            value={
                              newDates[
                                promotion._id
                              ] || ""
                            }
                            onChange={(event) =>
                              setNewDates(
                                (current) => ({
                                  ...current,
                                  [promotion._id]:
                                    event.target.value,
                                }),
                              )
                            }
                            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-500"
                          />
                        </div>

                        <button
                          type="button"
                          disabled={
                            !newDates[
                              promotion._id
                            ] ||
                            reactivatingId ===
                              promotion._id
                          }
                          onClick={() =>
                            reactivatePromotion(
                              promotion._id,
                            )
                          }
                          className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {reactivatingId ===
                          promotion._id
                            ? "Reactivando..."
                            : "Reactivar"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
    </section>
  );
}
