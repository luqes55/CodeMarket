
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Store } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface BusinessCategory {
  _id?: string;
  name?: string;
}

interface Business {
  _id: string;
  name: string;
  description?: string;
  address?: string;
  logo?: string;
  coverImage?: string;
  images?: string[];
  active?: boolean;
  category?: BusinessCategory | string;
}

export default function FeaturedBusinesses() {
  const router = useRouter();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      try {
        setLoading(true);
        setError(false);

        const response = await apiFetch<Business[]>(
          undefined,
          "/businesses",
        );

        if (cancelled) return;

        const activeBusinesses = Array.isArray(response)
          ? response.filter((business) => business.active !== false)
          : [];

        setBusinesses(activeBusinesses.slice(0, 6));
      } catch (err) {
        console.error("Error cargando negocios destacados:", err);

        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, []);

  function openBusiness(business: Business) {
    if (!business.name?.trim()) return;

    router.push(
      `/comercios/${encodeURIComponent(business.name.trim())}`,
    );
  }

  function getCategoryName(
    category?: BusinessCategory | string,
  ) {
    if (!category) return "Negocio local";

    if (typeof category === "string") {
      return category;
    }

    return category.name || "Negocio local";
  }

  if (loading) {
    return (
      <section className="py-6">
        <h2 className="mb-4 text-xl font-bold">
          Negocios destacados
        </h2>

        <p className="text-sm text-gray-500">
          Cargando negocios...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-6">
        <h2 className="mb-4 text-xl font-bold">
          Negocios destacados
        </h2>

        <p className="text-sm text-gray-500">
          No fue posible cargar los negocios.
        </p>
      </section>
    );
  }

  if (businesses.length === 0) {
    return (
      <section className="py-6">
        <h2 className="mb-4 text-xl font-bold">
          Negocios destacados
        </h2>

        <p className="text-sm text-gray-500">
          Todavía no hay negocios disponibles.
        </p>
      </section>
    );
  }

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">
          Negocios destacados
        </h2>

        <button
          type="button"
          onClick={() => router.push("/explorar")}
          className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Ver todos
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {businesses.map((business) => {
          const image =
            business.coverImage ||
            business.logo ||
            business.images?.[0];

          return (
            <button
              key={business._id}
              type="button"
              onClick={() => openBusiness(business)}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white text-left transition hover:shadow-md"
            >
              <div className="relative h-36 bg-gray-100">
                {image ? (
                  <img
                    src={image}
                    alt={business.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    <Store size={36} />
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="truncate font-semibold text-gray-900">
                  {business.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {getCategoryName(business.category)}
                </p>

                {business.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                    {business.description}
                  </p>
                )}

                {business.address && (
                  <p className="mt-3 flex items-center gap-1 text-xs text-gray-500">
                    <MapPin size={14} />
                    <span className="truncate">
                      {business.address}
                    </span>
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
