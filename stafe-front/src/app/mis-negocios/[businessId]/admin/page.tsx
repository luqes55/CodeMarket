
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  Store,
  ArrowLeft,
  ExternalLink,
  Package,
  Megaphone,
  Image as ImageIcon,
  Settings,
  MapPin,
  Phone,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ClipboardList,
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
  modules?: string[];
  customFields?: Record<string, unknown>;
};

function normalizeBusiness(data: unknown): Business | null {
  if (!data || typeof data !== "object") return null;

  const value = data as Record<string, unknown>;

  for (const key of ["business", "data"]) {
    const nested = value[key];

    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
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
  if (typeof category === "string") return category;
  return category.name || "Sin categoría";
}

export default function BusinessAdminPage() {
  const params = useParams<{ businessId: string }>();
  const businessId = params.businessId;

  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBusiness = useCallback(async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setError("Debes iniciar sesión para administrar tu negocio.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("No se pudo obtener tu sesión.");
      }

      // El panel privado continúa utilizando el ID de MongoDB.
      const result = await apiFetch<unknown>(
        token,
        `/businesses/${encodeURIComponent(businessId)}`,
      );

      const normalized = normalizeBusiness(result);

      if (!normalized) {
        throw new Error("No se encontraron los datos del negocio.");
      }

      setBusiness(normalized);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar el panel.",
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, getToken, businessId]);

  useEffect(() => {
    void loadBusiness();
  }, [loadBusiness]);

  if (!isLoaded || loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-500">
        <LoaderCircle size={25} className="animate-spin" />
        Cargando panel de administración...
      </main>
    );
  }

  if (error || !business) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link
          href="/mis-negocios"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Volver a mis negocios
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <AlertCircle size={25} className="mb-3 text-red-600" />

          <h1 className="font-bold text-red-800">
            No pudimos abrir el panel
          </h1>

          <p className="mt-2 break-words text-sm text-red-700">
            {error || "No se encontró el negocio."}
          </p>

          <button
            type="button"
            onClick={() => void loadBusiness()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700"
          >
            <RefreshCw size={16} />
            Intentar nuevamente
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

  const publicBusinessUrl = `/comercios/${encodeURIComponent(
    business.name.trim(),
  )}`;

  const sections = [
    {
      title: "Catálogo",
      description:
        "Crea y administra productos, platos, servicios y ofertas.",
      icon: Package,
      href: `/mis-negocios/${encodeURIComponent(businessId)}/catalogo`,
      label: "Administrar catálogo",
    },
    {
      title: "Promociones",
      description:
        "Gestiona las promociones y ofertas comerciales de tu negocio.",
      icon: Megaphone,
      href: `/mis-negocios/${encodeURIComponent(businessId)}/promociones`,
      label: "Ver promociones",
    },
    
  ];

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 pb-24 sm:px-6 sm:py-10">
      <Link
        href="/mis-negocios"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Volver a mis negocios
      </Link>

      <header className="mb-8">
        <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
          <Settings size={17} />
          Administración del comercio
        </div>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
          Panel de administración
        </h1>

        <p className="mt-2 text-gray-500">
          Gestiona la información y las funciones de tu negocio.
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row">
          <div className="w-full bg-gray-100 sm:w-64 sm:shrink-0">
            <div className="relative h-48 sm:h-52">
              {business.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={business.coverImage}
                  alt={`Portada de ${business.name}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-blue-50 to-gray-100">
                  <Store size={58} className="text-gray-300" />
                  <span className="text-xs text-gray-400">
                    Sin portada
                  </span>
                </div>
              )}

              {business.logo && (
                <div className="absolute bottom-3 left-3 h-16 w-16 overflow-hidden rounded-xl border-2 border-white bg-white shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={business.logo}
                    alt={`Logo de ${business.name}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {galleryImages.length > 0 && (
              <div className="grid grid-cols-3 gap-1 p-2">
                {galleryImages.slice(0, 6).map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="aspect-square overflow-hidden rounded-md bg-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt={`Foto ${index + 1} de ${business.name}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {getCategory(business.category)}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  business.active === false
                    ? "bg-gray-100 text-gray-600"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {business.active === false ? "Inactivo" : "Activo"}
              </span>
            </div>

            <h2 className="mt-3 break-words text-2xl font-bold text-gray-900">
              {business.name}
            </h2>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
              {business.description ||
                "Este negocio aún no tiene descripción."}
            </p>

            {business.address && (
              <p className="mt-4 flex items-start gap-2 text-sm text-gray-500">
                <MapPin size={17} className="mt-0.5 shrink-0" />
                <span>{business.address}</span>
              </p>
            )}

            {business.phone && (
              <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                <Phone size={17} className="shrink-0" />
                <span>{business.phone}</span>
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/mis-negocios/${encodeURIComponent(businessId)}`}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Ver detalles
              </Link>

              <Link
                href={publicBusinessUrl}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Ver comercio
                <ExternalLink size={16} />
              </Link>

              <Link
                href={`/mis-negocios/${encodeURIComponent(businessId)}/editar`}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                <Settings size={16} />
                Editar negocio
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-9">
        <h2 className="text-xl font-bold text-gray-900">
          Herramientas del negocio
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Desde aquí podrás acceder a las distintas áreas de administración.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <Link
                key={section.title}
                href={section.href}
                className="block rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <section.icon size={23} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {section.title}
                    </h3>

                    <p className="mt-1 text-sm leading-5 text-gray-500">
                      {section.description}
                    </p>

                    <span className="mt-3 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {section.label}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
