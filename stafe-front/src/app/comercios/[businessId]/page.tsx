
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Store,
  Images,
  Image as ImageIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Business {
  _id: string;
  name: string;
  description?: string;
  phone?: string;
  address?: string;
  logo?: string;
  coverImage?: string;
  images?: string[];
  active?: boolean;
  category?: {
    _id?: string;
    name?: string;
  } | string | null;
}

export default function BusinessDetailPage() {
  const params = useParams<{ businessId: string }>();
  const router = useRouter();

  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadBusiness() {
      try {
        setLoading(true);
        setError(false);

        const data = await apiFetch<Business>(
          null,
          `/businesses/${params.businessId}`,
        );

        if (!cancelled) {
          setBusiness(data);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (params.businessId) {
      void loadBusiness();
    }

    return () => {
      cancelled = true;
    };
  }, [params.businessId]);

  if (loading) {
    return (
      <main className="mx-auto min-h-screen max-w-[600px] p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-40 rounded bg-gray-200" />
          <div className="h-64 rounded-xl bg-gray-200" />
          <div className="h-7 w-2/3 rounded bg-gray-200" />
          <div className="h-4 rounded bg-gray-100" />
          <div className="h-4 w-4/5 rounded bg-gray-100" />
        </div>
      </main>
    );
  }

  if (error || !business) {
    return (
      <main className="mx-auto min-h-screen max-w-[600px] p-6">
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-sm text-gray-600 hover:text-black"
        >
          <ArrowLeft size={18} />
          Volver
        </button>

        <div className="rounded-xl border p-6 text-center">
          <Store size={40} className="mx-auto mb-3 text-gray-400" />
          <p className="font-medium">
            No pudimos encontrar este negocio.
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Puede que ya no exista o que no esté disponible.
          </p>
        </div>
      </main>
    );
  }

  const category =
    typeof business.category === "object" && business.category
      ? business.category.name
      : business.category;

  const gallery = (business.images ?? []).filter(
    (url): url is string => Boolean(url),
  );

  const coverImage = business.coverImage || business.logo;

  return (
    <main className="mx-auto min-h-screen max-w-[600px] bg-white pb-24">
      {/* Encabezado */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-white/95 p-3 backdrop-blur">
        <button
          onClick={() => router.back()}
          aria-label="Volver"
          className="rounded-full p-2 transition hover:bg-gray-100"
        >
          <ArrowLeft size={22} />
        </button>

        <h1 className="text-lg font-bold">Detalle del negocio</h1>
      </header>

      {/* Portada */}
      <section className="relative overflow-hidden rounded-t-2xl">
        {coverImage ? (
          <button
            type="button"
            onClick={() => setSelectedImage(coverImage)}
            className="block h-56 w-full overflow-hidden rounded-t-2xl bg-gray-100 sm:h-72"
            aria-label="Ampliar portada"
          >
            <img
              src={coverImage}
              alt={`Portada de ${business.name}`}
              className="h-full w-full object-cover"
            />
          </button>
        ) : (
          <div className="flex h-48 items-center justify-center rounded-t-2xl bg-gray-100 sm:h-56">
            <Store size={56} className="text-gray-400" />
          </div>
        )}
      </section>

      {/* Información principal */}
      <section className="space-y-5 p-5">
        <div className="flex items-center gap-4">
          {business.logo ? (
            <button
              type="button"
              onClick={() => setSelectedImage(business.logo!)}
              aria-label="Ampliar logo"
              className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              <img
                src={business.logo}
                alt={`Logo de ${business.name}`}
                className="h-full w-full object-cover"
              />
            </button>
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border bg-gray-50">
              <Store size={32} className="text-gray-400" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="break-words text-2xl font-bold">
              {business.name}
            </h2>

            {category && (
              <p className="mt-1 text-sm font-medium text-orange-600">
                {category}
              </p>
            )}
          </div>
        </div>

        {/* Descripción */}
        <div>
          <h3 className="mb-2 font-semibold">Acerca del negocio</h3>
          <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
            {business.description ||
              "Este negocio aún no tiene descripción."}
          </p>
        </div>

        {/* Contacto */}
        {(business.address || business.phone) && (
          <div className="space-y-4 border-t pt-4">
            <h3 className="font-semibold">Información de contacto</h3>

            {business.address && (
              <div className="flex items-start gap-3 text-sm text-gray-700">
                <MapPin
                  size={20}
                  className="mt-0.5 shrink-0 text-orange-600"
                />
                <div>
                  <p className="font-medium">Dirección</p>
                  <p className="mt-0.5 text-gray-500">
                    {business.address}
                  </p>
                </div>
              </div>
            )}

            {business.phone && (
              <div className="flex items-start gap-3 text-sm text-gray-700">
                <Phone
                  size={20}
                  className="mt-0.5 shrink-0 text-orange-600"
                />
                <div>
                  <p className="font-medium">Teléfono</p>
                  <a
                    href={`tel:${business.phone}`}
                    className="mt-0.5 inline-block text-gray-500 hover:text-orange-600"
                  >
                    {business.phone}
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Galería */}
        {gallery.length > 0 && (
          <div className="border-t pt-4">
            <div className="mb-3 flex items-center gap-2">
              <Images size={20} className="text-orange-600" />
              <h3 className="font-semibold">Galería de imágenes</h3>
              <span className="text-sm text-gray-400">
                ({gallery.length})
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(url)}
                  aria-label={`Ampliar imagen ${index + 1}`}
                  className="group aspect-square overflow-hidden rounded-xl bg-gray-100"
                >
                  <img
                    src={url}
                    alt={`${business.name}, imagen ${index + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {!business.description &&
          !business.address &&
          !business.phone &&
          gallery.length === 0 && (
            <p className="text-sm text-gray-400">
              Este negocio aún no ha agregado más información.
            </p>
          )}
      </section>

      {/* Visor de imagen ampliada */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-90 flex items-center justify-center bg-black/95 p-2"
          onClick={() => setSelectedImage(null)}
          role="button"
          tabIndex={0}
          aria-label="Cerrar imagen ampliada"
          onKeyDown={(event) => {
            if (event.key === "Escape" || event.key === "Enter") {
              setSelectedImage(null);
            }
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white hover:bg-white/25"
          >
            Cerrar ✕
          </button>

          <img
            src={selectedImage}
            alt={`Imagen de ${business.name}`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
          />
        </div>
      )}
    </main>
  );
}
