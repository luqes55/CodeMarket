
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
  Utensils,
  Megaphone,
  Settings,
  MapPin,
  Phone,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Pencil,
  ChevronRight,
  Image as ImageIcon,
  CircleCheck,
  Clock,
  Wrench,
  BedDouble,
  Compass,
  BriefcaseBusiness,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { apiFetch } from "@/lib/api";

type BusinessModule =
  | "CATALOG"
  | "MENU"
  | "SERVICES"
  | "ROOMS"
  | "EXPERIENCES"
  | "PROMOTIONS";

type Category = {
  _id?: string;
  name?: string;
  modules?: BusinessModule[];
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
  category?: string | Category;
  active?: boolean;
  modules?: BusinessModule[];
  customFields?: Record<string, unknown>;
};

type AdminSection = {
  key: BusinessModule;
  title: string;
  description: string;
  detail: string;
  icon: LucideIcon;
  href: string;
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

function getCategoryName(category?: Business["category"]) {
  if (!category) return "Sin categoría";
  if (typeof category === "string") return category;
  return category.name || "Sin categoría";
}

function getCategoryModules(
  business: Business,
): BusinessModule[] {
  const validModules: BusinessModule[] = [
    "CATALOG",
    "MENU",
    "SERVICES",
    "ROOMS",
    "EXPERIENCES",
    "PROMOTIONS",
  ];

  // Preferir los módulos de la categoría, si el backend los incluye.
  const category =
    business.category && typeof business.category === "object"
      ? business.category
      : undefined;

  const configuredModules = category?.modules ?? business.modules;

  if (!Array.isArray(configuredModules)) {
    // Compatibilidad con respuestas que todavía no incluyen modules.
    return ["CATALOG", "PROMOTIONS"];
  }

  return Array.from(
    new Set(
      configuredModules.filter(
        (module): module is BusinessModule =>
          validModules.includes(module as BusinessModule),
      ),
    ),
  );
}

function createBusinessSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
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
          : "No fue posible cargar el perfil del negocio.",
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
      <main className="flex min-h-[65vh] items-center justify-center gap-3 bg-gray-50 px-4 text-gray-500">
        <LoaderCircle
          size={26}
          className="animate-spin text-orange-500"
        />
        <span className="text-sm font-medium">
          Preparando el perfil de tu negocio...
        </span>
      </main>
    );
  }

  if (error || !business) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/mis-negocios"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600"
          >
            <ArrowLeft size={17} />
            Mis negocios
          </Link>

          <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertCircle size={25} />
            </div>

            <h1 className="text-xl font-bold text-gray-900">
              No pudimos abrir tu negocio
            </h1>

            <p className="mt-2 break-words text-sm leading-6 text-gray-600">
              {error || "No se encontró el negocio solicitado."}
            </p>

            <button
              type="button"
              onClick={() => void loadBusiness()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              <RefreshCw size={16} />
              Intentar nuevamente
            </button>
          </div>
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

  const isActive = business.active !== false;
  const modules = getCategoryModules(business);
  const categoryName = getCategoryName(business.category);

  // El perfil público se identifica mediante el nombre normalizado.
  const publicBusinessUrl = `/comercios/${encodeURIComponent(business.name.trim())}`;

  const catalogUrl =
    `/mis-negocios/${encodeURIComponent(businessId)}/catalogo`;

  const promotionsUrl =
    `/mis-negocios/${encodeURIComponent(businessId)}/promociones`;

  const sections: AdminSection[] = [];

  if (modules.includes("CATALOG")) {
    sections.push({
      key: "CATALOG",
      title: "Catálogo",
      description:
        "Administra los productos, referencias, precios e imágenes de tu negocio.",
      detail: "Gestionar productos",
      icon: Package,
      href: `${catalogUrl}?section=CATALOG`,
    });
  }

  if (modules.includes("MENU")) {
    sections.push({
      key: "MENU",
      title: "Menú",
      description:
        "Organiza platos, bebidas, precios y disponibilidad de tu menú.",
      detail: "Gestionar menú",
      icon: Utensils,
      href: `${catalogUrl}?section=MENU`,
    });
  }

  if (modules.includes("SERVICES")) {
    sections.push({
      key: "SERVICES",
      title: "Servicios",
      description:
        "Administra los servicios que ofreces y la información de cada uno.",
      detail: "Gestionar servicios",
      icon: Wrench,
      href: `${catalogUrl}?section=SERVICES`,
    });
  }

  if (modules.includes("ROOMS")) {
    sections.push({
      key: "ROOMS",
      title: "Habitaciones",
      description:
        "Organiza los alojamientos, sus capacidades, características y tarifas.",
      detail: "Gestionar habitaciones",
      icon: BedDouble,
      href: `${catalogUrl}?section=ROOMS`,
    });
  }

  if (modules.includes("EXPERIENCES")) {
    sections.push({
      key: "EXPERIENCES",
      title: "Experiencias",
      description:
        "Publica recorridos, actividades y experiencias disponibles para tus clientes.",
      detail: "Gestionar experiencias",
      icon: Compass,
      href: `${catalogUrl}?section=EXPERIENCES`,
    });
  }

  if (modules.includes("PROMOTIONS")) {
    sections.push({
      key: "PROMOTIONS",
      title: "Promociones",
      description:
        "Gestiona tus ofertas y destaca las oportunidades para tus clientes.",
      detail: "Impulsar tus ventas",
      icon: Megaphone,
      href: promotionsUrl,
    });
  }

  return (
    <main className="min-h-screen bg-[#f8f8f7] pb-24">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/mis-negocios"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-orange-600"
          >
            <ArrowLeft size={17} />
            Mis negocios
          </Link>

          <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-500">
            <Settings size={14} />
            Administración comercial
          </span>
        </div>

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="relative h-48 overflow-hidden bg-gradient-to-br from-orange-200 via-orange-100 to-amber-50 sm:h-64 lg:h-72">
            {business.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.coverImage}
                alt={`Portada de ${business.name}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Store
                  size={76}
                  strokeWidth={1}
                  className="text-orange-400/70"
                />
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />

            <div className="absolute bottom-4 right-4 sm:bottom-5 sm:right-5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/95 px-3 py-1.5 text-xs font-semibold shadow-sm ${
                  isActive ? "text-emerald-700" : "text-gray-600"
                }`}
              >
                {isActive ? (
                  <CircleCheck size={14} />
                ) : (
                  <Clock size={14} />
                )}
                {isActive ? "Negocio activo" : "Negocio inactivo"}
              </span>
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-8 sm:pb-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="-mt-12 flex min-w-0 items-end gap-4 sm:-mt-14">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-md sm:h-28 sm:w-28">
                  {business.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={business.logo}
                      alt={`Logo de ${business.name}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-orange-50 text-orange-500">
                      <Store size={38} strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 pb-1 pt-14 sm:pt-16">
                  <span className="inline-flex max-w-full items-center rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                    <span className="truncate">{categoryName}</span>
                  </span>

                  <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                    {business.name}
                  </h1>

                  <p className="mt-1 text-sm text-gray-500">
                    Perfil de tu negocio en Vitrina Comercial
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2 sm:pb-1">
                <Link
                  href={`/mis-negocios/${encodeURIComponent(businessId)}/editar`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
                >
                  <Pencil size={16} />
                  Editar perfil
                </Link>

                <Link
                  href={publicBusinessUrl}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                >
                  <ExternalLink size={16} />
                  Ver tienda
                </Link>
              </div>
            </div>

            <div className="my-7 border-t border-gray-100" />

            <div className="max-w-3xl">
              <h2 className="text-sm font-bold text-gray-900">
                Sobre el negocio
              </h2>

              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
                {business.description?.trim() ||
                  "Todavía no has agregado una descripción. Cuéntales a tus clientes qué hace especial a tu negocio."}
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50/80 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                  <MapPin size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">
                    Dirección
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                    {business.address || "Sin dirección registrada"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50/80 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                  <Phone size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">
                    Teléfono de contacto
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                    {business.phone || "Sin teléfono registrado"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">
            Centro de gestión
          </p>

          <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
            Administra tu negocio
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Las herramientas disponibles se adaptan a la categoría de tu
            negocio.
          </p>

          {sections.length > 0 ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {sections.map((section) => {
                const Icon = section.icon;

                return (
                  <Link
                    key={section.key}
                    href={section.href}
                    className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 transition group-hover:bg-orange-500 group-hover:text-white">
                        <Icon size={23} strokeWidth={1.8} />
                      </div>

                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-100 text-gray-400 transition group-hover:border-orange-200 group-hover:bg-orange-50 group-hover:text-orange-600">
                        <ChevronRight size={18} />
                      </div>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-gray-900">
                      {section.title}
                    </h3>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                      {section.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-sm font-semibold text-orange-600">
                        {section.detail}
                      </span>
                      <span className="text-xs font-medium text-gray-400">
                        Administrar
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-800">
              Esta categoría todavía no tiene módulos de administración
              configurados. Revisa la configuración de la categoría.
            </div>
          )}
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Galería del negocio
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Imágenes que ayudan a tus clientes a conocer tu negocio.
              </p>
            </div>

            <Link
              href={`/mis-negocios/${encodeURIComponent(businessId)}/editar`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 transition hover:text-orange-700"
            >
              <Pencil size={15} />
              Editar imágenes
            </Link>
          </div>

          {galleryImages.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {galleryImages.slice(0, 8).map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-gray-200 bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt={`Imagen ${index + 1} de ${business.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-9 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                <ImageIcon size={23} />
              </div>

              <h3 className="mt-3 text-sm font-semibold text-gray-800">
                Tu galería está esperando imágenes
              </h3>

              <p className="mt-1 max-w-sm text-sm leading-6 text-gray-500">
                Agrega fotografías para mostrar tus productos, instalaciones
                o la experiencia que ofreces.
              </p>

              <Link
                href={`/mis-negocios/${encodeURIComponent(businessId)}/editar`}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-orange-200 px-4 py-2.5 text-sm font-semibold text-orange-700 transition hover:bg-orange-50"
              >
                <ImageIcon size={16} />
                Completar perfil
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
