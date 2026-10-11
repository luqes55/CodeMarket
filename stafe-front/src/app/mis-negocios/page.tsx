
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import {
  Store,
  Plus,
  MapPin,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Building2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type CategoryInfo = {
  _id?: string;
  id?: string;
  name?: string;
};

type Business = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  logo?: string;
  coverImage?: string;
  images?: string[];
  category?: string | CategoryInfo;
  active?: boolean;
};

function normalizeBusinesses(result: unknown): Business[] {
  if (Array.isArray(result)) {
    return result as Business[];
  }

  if (!result || typeof result !== "object") {
    return [];
  }

  const data = result as Record<string, unknown>;

  const candidates = [
    data.businesses,
    data.items,
    data.results,
    data.data,
    data.business,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate as Business[];
    }

    if (candidate && typeof candidate === "object") {
      const nested = candidate as Record<string, unknown>;

      for (const key of ["businesses", "items", "results"]) {
        if (Array.isArray(nested[key])) {
          return nested[key] as Business[];
        }
      }

      if (nested._id || nested.id) {
        return [nested as unknown as Business];
      }
    }
  }

  if (data._id || data.id) {
    return [data as unknown as Business];
  }

  return [];
}

function getCategoryName(category?: string | CategoryInfo) {
  if (!category) return "Sin categoría";

  if (typeof category === "string") {
    return category;
  }

  return category.name || "Sin categoría";
}

export default function MisNegociosPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBusinesses = useCallback(async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setBusinesses([]);
      setError("Debes iniciar sesión para consultar tus negocios.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error(
          "No fue posible obtener tu sesión. Inicia sesión nuevamente.",
        );
      }

      const result = await apiFetch<unknown>(
        token,
        "/businesses/my-business",
      );

      setBusinesses(normalizeBusinesses(result));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar tus negocios.",
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, getToken]);

  useEffect(() => {
    void loadBusinesses();
  }, [loadBusinesses]);

  if (!isLoaded || loading) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-10">
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-gray-500">
          <LoaderCircle className="h-9 w-9 animate-spin" />
          <p>Cargando tus negocios...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10">
      {/* Encabezado */}
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-700">
            <Store size={18} />
            <span>Panel comercial</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Mis negocios
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Administra tus comercios desde un solo lugar.
          </p>
        </div>

        <Link
          href="/mis-negocios/crear"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Crear negocio
        </Link>
      </header>

      {/* Error */}
      {error && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 shrink-0 text-red-600"
              size={22}
            />

            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-red-800">
                No pudimos cargar tus negocios
              </h2>

              <p className="mt-1 break-words text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void loadBusinesses()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
              >
                <RefreshCw size={16} />
                Intentar nuevamente
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Lista vacía */}
      {!error && businesses.length === 0 && (
        <section className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center sm:px-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Building2 size={32} />
          </div>

          <h2 className="text-xl font-bold text-gray-900">
            Todavía no tienes negocios
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Crea tu primer negocio para comenzar a administrar tu comercio en
            Vitrina Comercial.
          </p>

          <Link
            href="/mis-negocios/crear"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Crear mi primer negocio
          </Link>
        </section>
      )}

      {/* Tarjetas de negocios */}
      {!error && businesses.length > 0 && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">
              Tus comercios
            </h2>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
              {businesses.length}{" "}
              {businesses.length === 1 ? "negocio" : "negocios"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((business, index) => {
              const businessId = business._id || business.id;
              const coverUrl = business.coverImage;
              const logoUrl = business.logo;

              return (
                <article
                  key={businessId || `${business.name}-${index}`}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Portada y logo */}
                  <div className="relative h-40 overflow-hidden bg-gray-100">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={`Portada de ${business.name}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                        <Store
                          size={46}
                          className="text-indigo-300"
                        />
                      </div>
                    )}

                    {/* Estado */}
                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                        business.active === false
                          ? "bg-gray-100 text-gray-600"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {business.active === false ? "Inactivo" : "Activo"}
                    </span>

                    {/* Logo superpuesto */}
                    {logoUrl && (
                      <div className="absolute bottom-3 left-4 h-16 w-16 overflow-hidden rounded-xl border-2 border-white bg-white shadow-md">
                        <img
                          src={logoUrl}
                          alt={`Logo de ${business.name}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Información */}
                  <div className="p-5">
                    <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                      {getCategoryName(business.category)}
                    </p>

                    <h3 className="mt-2 line-clamp-1 text-lg font-bold text-gray-900">
                      {business.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                      {business.description ||
                        "Sin descripción disponible."}
                    </p>

                    {business.address && (
                      <div className="mt-4 flex items-start gap-2 text-sm text-gray-500">
                        <MapPin
                          size={17}
                          className="mt-0.5 shrink-0"
                        />
                        <span className="line-clamp-2">
                          {business.address}
                        </span>
                      </div>
                    )}

                    {/* Enlace a administración */}
                    {businessId ? (
                      <Link
                        href={`/mis-negocios/${businessId}/admin`}
                        className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                      >
                        Administrar negocio
                        <ArrowRight size={17} />
                      </Link>
                    ) : (
                      <p className="mt-5 rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
                        No se encontró el identificador de este negocio.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
