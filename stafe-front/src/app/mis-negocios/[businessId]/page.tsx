
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Store,
  MapPin,
  Phone,
  ArrowLeft,
  Settings,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ImageIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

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
  category?: string | { name?: string };
  active?: boolean;
};

function normalizeBusiness(data: unknown): Business | null {
  if (!data || typeof data !== "object") return null;

  const value = data as Record<string, unknown>;

  for (const key of ["business", "data"]) {
    const nested = value[key];

    if (
      nested &&
      typeof nested === "object" &&
      !Array.isArray(nested)
    ) {
      const result = normalizeBusiness(nested);

      if (result) return result;
    }
  }

  if (typeof value.name === "string") {
    return value as unknown as Business;
  }

  return null;
}

function getCategory(category?: Business["category"]) {
  if (!category) return "Sin categoría";

  if (typeof category === "string") {
    return category;
  }

  return category.name || "Sin categoría";
}

export default function BusinessDetailPage() {
  const params = useParams<{ businessId: string }>();

  // La carpeta dinámica puede seguir llamándose [businessId],
  // pero su valor ahora contiene el nombre del negocio.
  const businessName = decodeURIComponent(
    Array.isArray(params.businessId)
      ? params.businessId[0]
      : params.businessId,
  );

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBusiness = useCallback(async () => {
    if (!businessName?.trim()) {
      setError("No se especificó el nombre del negocio.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setBusiness(null);

    try {
      // Consulta pública por el nombre real del negocio.
      // No requiere iniciar sesión.
      const result = await apiFetch<unknown>(
        undefined,
        `/businesses/${encodeURIComponent(
          businessName.trim(),
        )}`,
      );

      const normalized = normalizeBusiness(result);

      if (!normalized) {
        throw new Error(
          "La respuesta no contiene los datos del negocio.",
        );
      }

      setBusiness(normalized);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar el negocio.",
      );
    } finally {
      setLoading(false);
    }
  }, [businessName]);

  useEffect(() => {
    void loadBusiness();
  }, [loadBusiness]);

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-500">
        <LoaderCircle className="animate-spin" size={25} />
        Cargando negocio...
      </main>
    );
  }

  if (error || !business) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link
          href="/explorar"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Volver a explorar
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <AlertCircle className="mb-3 text-red-600" size={25} />

          <h1 className="font-bold text-red-800">
            No pudimos cargar el negocio
          </h1>

          <p className="mt-2 break-words text-sm text-red-700">
            {error || "No se encontraron los datos solicitados."}
          </p>

          <button
            type="button"
            onClick={() => void loadBusiness()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700"
          >
            <RefreshCw size={16} />
            Reintentar
          </button>
        </div>
      </main>
    );
  }

  const galleryImages = Array.isArray(business.images)
    ? business.images.filter(
        (image): image is string =>
          typeof image === "string" && image.trim().length > 0,
      )
    : [];

  const businessId = business._id || business.id;

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-6 pb-24 sm:px-6 sm:py-10">
      <Link
        href="/explorar"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Volver a explorar
      </Link>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {/* Portada */}
        <div className="relative flex h-52 items-center justify-center bg-gray-100 sm:h-72">
          {business.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.coverImage}
              alt={`Portada de ${business.name}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-blue-50 to-gray-100">
              <Store size={54} className="text-gray-300" />
              <span className="text-sm text-gray-400">
                Sin imagen de portada
              </span>
            </div>
          )}
        </div>

        <div className="p-5 sm:p-8">
          {/* Logo, nombre y acciones */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="-mt-12 flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-gray-100 shadow-sm sm:h-24 sm:w-24">
                {business.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={business.logo}
                    alt={`Logo de ${business.name}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Store size={35} className="text-gray-300" />
                )}
              </div>

              <div className="min-w-0 pt-1">
                <span className="text-sm font-medium text-blue-600">
                  {getCategory(business.category)}
                </span>

                <h1 className="mt-1 break-words text-2xl font-bold text-gray-900 sm:text-3xl">
                  {business.name}
                </h1>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    business.active === false
                      ? "bg-gray-100 text-gray-600"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {business.active === false ? "Inactivo" : "Activo"}
                </span>
              </div>
            </div>

            {businessId && (
              <Link
                href={`/mis-negocios/${encodeURIComponent(businessId)}/admin`}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Settings size={18} />
                Administrar
              </Link>
            )}
          </div>

          {/* Descripción */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <h2 className="font-semibold text-gray-900">
              Descripción
            </h2>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
              {business.description ||
                "Este negocio aún no tiene descripción."}
            </p>
          </div>

          {/* Información de contacto */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
              <MapPin
                className="mt-0.5 shrink-0 text-gray-500"
                size={20}
              />

              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800">
                  Dirección
                </p>

                <p className="mt-1 break-words text-sm text-gray-600">
                  {business.address || "No registrada"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
              <Phone
                className="mt-0.5 shrink-0 text-gray-500"
                size={20}
              />

              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800">
                  Teléfono
                </p>

                <p className="mt-1 break-words text-sm text-gray-600">
                  {business.phone || "No registrado"}
                </p>
              </div>
            </div>
          </div>

          {/* Galería */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <div className="mb-4 flex items-center gap-2">
              <ImageIcon size={20} className="text-gray-500" />

              <h2 className="font-semibold text-gray-900">
                Fotos del negocio
              </h2>

              <span className="text-sm text-gray-400">
                ({galleryImages.length})
              </span>
            </div>

            {galleryImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {galleryImages.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="aspect-square overflow-hidden rounded-xl bg-gray-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt={`Foto ${index + 1} de ${business.name}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                Este negocio todavía no tiene fotos adicionales.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
