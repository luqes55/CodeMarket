
"use client";

import { CalendarDays, Tag } from "lucide-react";
import { useRouter } from "next/navigation";

interface ExplorePromotionCardProps {
  id: string;
  authorName: string;
  content: string;
  image?: string;
  promotionEndsAt: string;
}

export default function ExplorePromotionCard({
  id,
  authorName,
  content,
  image,
  promotionEndsAt,
}: ExplorePromotionCardProps) {
  const router = useRouter();

  const expiration = new Date(promotionEndsAt);

  const expirationText = Number.isNaN(expiration.getTime())
    ? "Fecha por confirmar"
    : `Hasta ${expiration.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
      })}`;

  return (
    <button
      type="button"
      onClick={() => router.push(`/post/${id}`)}
      className="flex w-full min-w-0 items-center gap-2 rounded-lg border border-gray-100 bg-white p-2 text-left transition hover:border-orange-200 hover:bg-orange-50/30"
    >
      {/* Imagen compacta */}
      <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-md bg-orange-50">
        {image ? (
          <img
            src={image}
            alt={authorName}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#f15a24]">
            <Tag size={21} strokeWidth={1.6} />
          </div>
        )}
      </div>

      {/* Información */}
      <div className="min-w-0 flex-1 overflow-hidden py-0.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-1.5 py-0.5 text-[9px] font-semibold text-[#f15a24]">
          <Tag size={10} />
          Oferta
        </span>

        <p className="mt-0.5 truncate text-xs font-semibold text-gray-900">
          {authorName}
        </p>

        <p className="line-clamp-1 text-[11px] leading-4 text-gray-500">
          {content || "Descubre esta promoción."}
        </p>

        <p className="mt-1 flex items-center gap-1 text-[10px] text-gray-400">
          <CalendarDays size={11} />
          {expirationText}
        </p>
      </div>
    </button>
  );
}
