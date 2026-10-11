
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "@clerk/nextjs";
import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import ExplorePromotionCard from "./ExplorePromotionCard";

interface PromotionAuthor {
  _id: string;
  name?: string;
  avatar?: {
    url?: string;
  };
}

interface PromotionBusiness {
  _id: string;
  name?: string;
  image?: string;
}

interface Promotion {
  _id: string;
  authorModel: "User" | "Business";
  author?: PromotionAuthor;
  business?: PromotionBusiness;
  content: string;
  images: string[];
  type: "promotion";
  promotionEndsAt: string;
  createdAt: string;
  active: boolean;
}

export default function ExplorePromotions() {
  const { getToken, isLoaded } = useAuth();

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [paused, setPaused] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Máximo cuatro promociones por columna.
  const columns = useMemo(() => {
    const result: Promotion[][] = [];

    for (let i = 0; i < promotions.length; i += 4) {
      result.push(promotions.slice(i, i + 4));
    }

    return result;
  }, [promotions]);

  const loadPromotions = useCallback(async () => {
    if (!isLoaded) return;

    setLoading(true);
    setError(false);

    try {
      const token = await getToken();

      const response = await apiFetch<Promotion[]>(
        token,
        "/posts/promotions?limit=12"
      );

      const now = Date.now();

      setPromotions(
        response.filter(
          (promotion) =>
            promotion.active &&
            promotion.type === "promotion" &&
            new Date(promotion.promotionEndsAt).getTime() > now
        )
      );
    } catch (err) {
      console.error("Error al cargar las promociones:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [getToken, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;

    void loadPromotions();
  }, [isLoaded, loadPromotions]);

  // Avanza aproximadamente una columna por interacción.
  const scrollColumns = (direction: "left" | "right") => {
    const container = scrollRef.current;
    if (!container) return;

    const firstColumn = container.querySelector<HTMLElement>(
      "[data-promotion-column]"
    );

    const columnWidth = firstColumn?.getBoundingClientRect().width ?? 300;
    const gap = 12;

    container.scrollBy({
      left: direction === "right" ? columnWidth + gap : -(columnWidth + gap),
      behavior: "smooth",
    });
  };

  // Avance automático; vuelve al inicio al llegar al final.
  useEffect(() => {
    if (loading || error || paused || columns.length < 2) {
      return;
    }

    const interval = window.setInterval(() => {
      const container = scrollRef.current;
      if (!container) return;

      const atEnd =
        container.scrollLeft + container.clientWidth >=
        container.scrollWidth - 8;

      container.scrollTo({
        left: atEnd ? 0 : container.scrollLeft + container.clientWidth,
        behavior: "smooth",
      });
    }, 5000);

    return () => window.clearInterval(interval);
  }, [loading, error, paused, columns.length]);

  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#f15a24]">
          <BadgePercent size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-gray-900 sm:text-lg">
            Ofertas y promociones
          </h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Descubre oportunidades vigentes
          </p>
        </div>

        {columns.length > 1 && !loading && !error && (
          <div className="flex shrink-0 gap-1.5">
            <button
              type="button"
              onClick={() => scrollColumns("left")}
              aria-label="Promociones anteriores"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-100"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() => scrollColumns("right")}
              aria-label="Más promociones"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-100"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex gap-3 overflow-hidden">
          {[1, 2, 3].map((column) => (
            <div
              key={column}
              className="flex w-[min(86vw,300px)] shrink-0 flex-col gap-2 sm:w-[320px] lg:w-[340px] xl:w-[360px]"
            >
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-[84px] animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-sm text-gray-600">
            No pudimos cargar las promociones.
          </p>

          <button
            type="button"
            onClick={() => void loadPromotions()}
            className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#f15a24]"
          >
            <RefreshCw size={14} />
            Intentar de nuevo
          </button>
        </div>
      ) : promotions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 px-4 py-5 text-center">
          <p className="text-sm font-medium text-gray-700">
            No hay promociones vigentes
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Aquí aparecerán las ofertas activas de la comunidad.
          </p>
        </div>
      ) : (
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onTouchCancel={() => setPaused(false)}
        >
          <div
            ref={scrollRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {columns.map((column, index) => (
              <div
                key={column[0]?._id ?? index}
                data-promotion-column
                className="flex w-[min(86vw,300px)] shrink-0 snap-start flex-col gap-2 sm:w-[320px] lg:w-[340px] xl:w-[360px]"
              >
                {column.map((promotion) => (
                  <ExplorePromotionCard
                    key={promotion._id}
                    id={promotion._id}
                    authorName={
                      promotion.business?.name ||
                      promotion.author?.name ||
                      "Usuario"
                    }
                    content={promotion.content}
                    image={promotion.images?.[0]}
                    promotionEndsAt={promotion.promotionEndsAt}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
