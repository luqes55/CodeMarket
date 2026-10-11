
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  MapPin,
  Store,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type BusinessCategory = {
  _id?: string;
  name?: string;
};

type Business = {
  _id: string;
  name: string;
  description?: string;
  address?: string;
  logo?: string;
  coverImage?: string;
  images?: string[];
  active?: boolean;
  category?: BusinessCategory | string | null;
};

export default function FeaturedBusinesses() {
  const router = useRouter();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      try {
        const data = await apiFetch<Business[]>(null, "/businesses");

        if (cancelled) return;

        setBusinesses(
          data
            .filter((business) => business.active !== false)
            .slice(0, 6),
        );
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section>
      {/* Encabezado */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#f15a24]">
          <Store size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-gray-900 sm:text-lg">
            Negocios destacados
          </h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Descubre los comercios de la comunidad
          </p>
        </div>
      </div>

      {/* Cargando */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-xl bg-gray-100 sm:h-44"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-gray-200 p-5 text-center">
          <p className="text-sm text-gray-600">
            No pudimos cargar los comercios.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 text-sm font-semibold text-[#f15a24]"
          >
            Intentar de nuevo
          </button>
        </div>
      ) : businesses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
          <Store
            className="mx-auto mb-2 text-gray-400"
            size={28}
          />
          <p className="text-sm font-medium text-gray-700">
            Aún no hay comercios para mostrar
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Cuando haya comercios activos, aparecerán aquí.
          </p>
        </div>
      ) : (
        <>
          {/* Tarjetas compactas */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {businesses.map((business) => {
              const category =
                typeof business.category === "object" &&
                business.category
                  ? business.category.name
                  : typeof business.category === "string"
                    ? business.category
                    : undefined;

              const cover = business.coverImage || business.logo;

              return (
                <button
                  key={business._id}
                  type="button"
                  onClick={() =>
                    router.push(`/comercios/${business._id}`)
                  }
                  className="group min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white text-left transition duration-200 hover:-translate-y-0.5 hover:border-orange-100 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                >
                  {/* Portada compacta */}
                  <div className="relative h-24 overflow-hidden bg-gray-100 sm:h-28">
                    {cover ? (
                      <img
                        src={cover}
                        alt={`Portada de ${business.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        <Store size={27} strokeWidth={1.4} />
                      </div>
                    )}

                    {/* Logo superpuesto */}
                    <div className="absolute bottom-2 left-2 flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border-2 border-white bg-white shadow-sm">
                      {business.logo ? (
                        <img
                          src={business.logo}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Store
                          size={20}
                          className="text-gray-400"
                          strokeWidth={1.5}
                        />
                      )}
                    </div>
                  </div>

                  {/* Información resumida */}
                  <div className="p-2.5 sm:p-3">
                    <h3 className="truncate text-sm font-bold text-gray-900">
                      {business.name}
                    </h3>

                    {category && (
                      <p className="mt-1 truncate text-[11px] font-medium text-[#f15a24] sm:text-xs">
                        {category}
                      </p>
                    )}

                    {business.address ? (
                      <p className="mt-2 flex min-w-0 items-center gap-1 text-[11px] text-gray-500">
                        <MapPin
                          size={12}
                          className="shrink-0"
                        />
                        <span className="truncate">
                          {business.address}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-2 text-[11px] text-gray-400">
                        Negocio local
                      </p>
                    )}

                    <div className="mt-2 flex items-center justify-end border-t border-gray-50 pt-2 text-[11px] font-semibold text-gray-500 transition group-hover:text-[#f15a24]">
                      Ver negocio
                      <ArrowRight
                        size={13}
                        className="ml-1 transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
