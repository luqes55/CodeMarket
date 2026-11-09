"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Store,
  Images,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  X,
  Tag,
  CalendarDays,
  Package,
  Utensils,
  Wrench,
  BedDouble,
  Compass,
  Image as ImageIcon,
  type LucideIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Category {
  _id?: string;
  name?: string;
  modules?: string[];
  businessModule?: string;
}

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
  category?: Category | string | null;
  customFields?: Record<string, unknown>;
}

type OfferingType =
  | "PRODUCT"
  | "MENU_ITEM"
  | "SERVICE"
  | "ROOM"
  | "EXPERIENCE";

interface Offering {
  _id: string;
  type: OfferingType;
  name: string;
  description?: string;
  price?: number | null;
  images: string[];
  active: boolean;
}

interface BusinessPost {
  _id: string;
  content?: string;
  type: "post" | "promotion" | "event";
  images?: string[];
  promotionEndsAt?: string;
  createdAt?: string;
  likesCount?: number;
  commentsCount?: number;
}

interface PostsResponse {
  posts: BusinessPost[];
  nextCursor: string | null;
}

interface ViewerState {
  images: string[];
  index: number;
}

const DEFAULT_LIMIT = 12;

const OFFERING_TYPES: OfferingType[] = [
  "PRODUCT",
  "MENU_ITEM",
  "SERVICE",
  "ROOM",
  "EXPERIENCE",
];

const TYPE_BADGES: Record<OfferingType, string> = {
  PRODUCT: "Producto",
  MENU_ITEM: "Menú",
  SERVICE: "Servicio",
  ROOM: "Habitación",
  EXPERIENCE: "Experiencia",
};

const TYPE_ICONS: Record<OfferingType, LucideIcon> = {
  PRODUCT: Package,
  MENU_ITEM: Utensils,
  SERVICE: Wrench,
  ROOM: BedDouble,
  EXPERIENCE: Compass,
};

function getCategoryName(category?: Business["category"]) {
  if (typeof category === "string") return category;
  return category?.name ?? "Negocio local";
}

function getSectionTitle(
  categoryName: string,
  offerings: Offering[],
): string {
  const category = categoryName.toLowerCase();
  const types = new Set(offerings.map((item) => item.type));

  // Con varios tipos de registros mezclados, el título es general.
  if (types.size > 1) return "Nuestro catálogo";

  const type = offerings[0]?.type;

  if (type === "MENU_ITEM" || category.includes("restaurante")) {
    return "Nuestro menú";
  }

  if (type === "SERVICE" || category.includes("taller")) {
    return "Nuestros servicios";
  }

  if (type === "ROOM" || category.includes("hotel")) {
    return "Alojamiento";
  }

  if (type === "EXPERIENCE" || category.includes("turismo")) {
    return "Experiencias";
  }

  return "Nuestro catálogo";
}

function getWhatsAppUrl(
  phone?: string,
  businessName?: string,
  itemName?: string,
) {
  if (!phone) return null;

  let number = phone.replace(/\D/g, "");

  if (number.length === 10) {
    number = `57${number}`;
  }

  if (number.length < 10) return null;

  const base = `Hola, vi ${businessName || "tu negocio"} en Vitrina Comercial`;

  const message = encodeURIComponent(
    itemName
      ? `${base} y quisiera información sobre «${itemName}».`
      : `${base} y quisiera más información.`,
  );

  return `https://wa.me/${number}?text=${message}`;
}

function formatPrice(price?: number | null) {
  if (price === null || price === undefined || !Number.isFinite(price)) {
    return "Consultar precio";
  }

  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(date?: string) {
  if (!date) return null;

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return null;

  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "No fue posible cargar el negocio.";
}

/**
 * Extrae un arreglo de una respuesta que puede venir envuelta
 * (por ejemplo { products: [...] }, { data: { items: [...] } }, etc.).
 */
function unwrapArray(data: unknown, keys: string[]): unknown[] {
  let value = data;

  for (let i = 0; i < 6; i++) {
    if (Array.isArray(value)) return value;

    if (!value || typeof value !== "object") return [];

    const record = value as Record<string, unknown>;

    const key = [...keys, "results", "docs", "result"].find(
      (candidate) => Array.isArray(record[candidate]),
    );

    if (key) return record[key] as unknown[];

    if (record.data && typeof record.data === "object") {
      value = record.data;
      continue;
    }

    return [];
  }

  return [];
}

function toPrice(value: unknown): number | null | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;

  if (value === null) return null;

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }

  return undefined;
}

/**
 * Convierte productos/platos (colección products) y offerings
 * (servicios, habitaciones, experiencias) al mismo formato.
 */
function normalizeCatalogItems(
  data: unknown,
  keys: string[],
  source: "product" | "offering",
): Offering[] {
  const items: Offering[] = [];

  for (const raw of unwrapArray(data, keys)) {
    if (!raw || typeof raw !== "object") continue;

    const record = raw as Record<string, unknown>;

    const name = String(record.name ?? "").trim();
    if (!name) continue;

    const id = String(record._id ?? record.id ?? "");

    const images = Array.isArray(record.images)
      ? record.images.filter(
          (image): image is string =>
            typeof image === "string" && image.length > 0,
        )
      : [];

    // Los productos antiguos pueden tener solo el campo "image".
    if (
      images.length === 0 &&
      typeof record.image === "string" &&
      record.image
    ) {
      images.push(record.image);
    }

    let type: OfferingType;

    if (source === "product") {
      type = record.type === "MENU_ITEM" ? "MENU_ITEM" : "PRODUCT";
    } else {
      type = OFFERING_TYPES.includes(record.type as OfferingType)
        ? (record.type as OfferingType)
        : "PRODUCT";
    }

    items.push({
      _id: id || `${source}-${name}`,
      type,
      name,
      description:
        typeof record.description === "string"
          ? record.description
          : undefined,
      price: toPrice(record.price),
      images,
      active: record.active !== false,
    });
  }

  return items;
}

export default function BusinessDetailPage() {
  const params = useParams<{ businessId: string }>();
  const router = useRouter();

  // La URL contiene el nombre del negocio.
  const businessName = params.businessId;

  const [business, setBusiness] = useState<Business | null>(null);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [posts, setPosts] = useState<BusinessPost[]>([]);

  const [loading, setLoading] = useState(true);
  const [offeringsLoading, setOfferingsLoading] = useState(false);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState("");

  const [viewer, setViewer] = useState<ViewerState | null>(null);

  const [activeSection, setActiveSection] = useState<
    "principal" | "about"
  >("principal");

  useEffect(() => {
    if (!businessName) return;

    let cancelled = false;

    async function loadBusiness() {
      setLoading(true);
      setError("");
      setBusiness(null);
      setOfferings([]);
      setPosts([]);

      try {
        const data = await apiFetch<Business>(
          null,
          `/businesses/by-name/${businessName.trim()}`,
        );

        if (cancelled) return;

        if (!data?._id) {
          throw new Error(
            "La respuesta del negocio no contiene un ID válido.",
          );
        }

        setBusiness(data);
        setOfferingsLoading(true);
        setPostsLoading(true);

        // Productos y platos viven en "products"; servicios, habitaciones
        // y experiencias en "offerings". Se consultan por separado.
        const [productsResult, offeringsResult, postsResult] =
          await Promise.allSettled([
            apiFetch<unknown>(null, `/products/business/${data._id}`),
            apiFetch<unknown>(null, `/businesses/${data._id}/offerings`),
            apiFetch<PostsResponse>(
              null,
              `/posts/business/${data._id}?limit=${DEFAULT_LIMIT}`,
            ),
          ]);

        if (cancelled) return;

        const products =
          productsResult.status === "fulfilled"
            ? normalizeCatalogItems(
                productsResult.value,
                ["products", "items"],
                "product",
              )
            : [];

        const otherOfferings =
          offeringsResult.status === "fulfilled"
            ? normalizeCatalogItems(
                offeringsResult.value,
                ["offerings", "items"],
                "offering",
              )
            : [];

        if (productsResult.status === "rejected") {
          console.error(
            "No fue posible cargar los productos:",
            productsResult.reason,
          );
        }

        if (offeringsResult.status === "rejected") {
          console.error(
            "No fue posible cargar los servicios:",
            offeringsResult.reason,
          );
        }

        // Se une todo sin duplicados y solo se muestra lo disponible.
        const merged = new Map<string, Offering>();

        for (const item of [...products, ...otherOfferings]) {
          if (!item.active) continue;

          const key = `${item.type}-${item._id}`;

          if (!merged.has(key)) {
            merged.set(key, item);
          }
        }

        setOfferings(Array.from(merged.values()));

        if (postsResult.status === "fulfilled") {
          const result = postsResult.value;

          setPosts(
            Array.isArray(result?.posts)
              ? result.posts
              : Array.isArray(result)
                ? (result as unknown as BusinessPost[])
                : [],
          );
        } else {
          console.error(
            "No fue posible cargar las publicaciones:",
            postsResult.reason,
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setOfferingsLoading(false);
          setPostsLoading(false);
        }
      }
    }

    void loadBusiness();

    return () => {
      cancelled = true;
    };
  }, [businessName]);

  const uniqueGalleryImages = useMemo(() => {
    const images = [
      business?.coverImage,
      business?.logo,
      ...(business?.images ?? []),
    ].filter((image): image is string => Boolean(image));

    return Array.from(new Set(images));
  }, [business?.coverImage, business?.logo, business?.images]);

  const categoryName = getCategoryName(business?.category);
  const whatsappUrl = getWhatsAppUrl(business?.phone, business?.name);

  const promotionPosts = posts.filter(
    (post) => post.type === "promotion",
  );

  const regularPosts = posts.filter(
    (post) => post.type !== "promotion",
  );

  const openViewer = useCallback((images: string[], index = 0) => {
    if (images.length === 0) return;

    setViewer({
      images,
      index: Math.min(Math.max(index, 0), images.length - 1),
    });
  }, []);

  const closeViewer = useCallback(() => {
    setViewer(null);
  }, []);

  const navigateViewer = useCallback((direction: -1 | 1) => {
    setViewer((current) => {
      if (!current || current.images.length < 2) return current;

      const nextIndex =
        (current.index + direction + current.images.length) %
        current.images.length;

      return { ...current, index: nextIndex };
    });
  }, []);

  const viewerOpen = viewer !== null;

  useEffect(() => {
    if (!viewerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") navigateViewer(-1);
      if (event.key === "ArrowRight") navigateViewer(1);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewerOpen, closeViewer, navigateViewer]);

  // Estado de carga.
  if (loading) {
    return (
      <main className="min-h-screen bg-white">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-gray-100 bg-white/95 px-4 backdrop-blur">
          <button
            onClick={() => router.back()}
            aria-label="Volver"
            className="rounded-full p-2 transition hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
        </header>

        <div className="mx-auto max-w-5xl animate-pulse px-3 pb-20 pt-4 sm:px-5">
          <div className="h-64 rounded-lg bg-gray-100 sm:h-80" />

          <div className="mt-4 flex items-center gap-4">
            <div className="h-16 w-16 rounded-lg bg-gray-100" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-48 rounded bg-gray-100" />
              <div className="h-3 w-32 rounded bg-gray-100" />
            </div>
          </div>

          <div className="mt-6 h-12 rounded-md bg-gray-100" />
          <div className="mt-8 h-5 w-44 rounded bg-gray-100" />

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="h-44 rounded-md bg-gray-100" />
            <div className="h-44 rounded-md bg-gray-100" />
            <div className="hidden h-44 rounded-md bg-gray-100 sm:block" />
          </div>
        </div>
      </main>
    );
  }

  // Estado de error.
  if (error || !business) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
        <div className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100">
            <Store size={26} className="text-gray-500" />
          </div>

          <h1 className="mt-4 text-xl font-semibold text-gray-900">
            No encontramos este negocio
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {error || "Puede que el negocio ya no esté disponible."}
          </p>

          <button
            onClick={() => router.push("/explorar")}
            className="mt-6 w-full rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            Explorar negocios
          </button>
        </div>
      </main>
    );
  }

  const offeringSectionTitle = offerings.length
    ? getSectionTitle(categoryName, offerings)
    : categoryName.toLowerCase().includes("restaurante")
      ? "Nuestro menú"
      : categoryName.toLowerCase().includes("hotel")
        ? "Alojamiento y experiencias"
        : "Nuestro catálogo";

  const coverImage = business.coverImage || business.logo;

  return (
    <main className="min-h-screen bg-white pb-12 text-gray-900">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <button
            onClick={() => router.back()}
            aria-label="Volver"
            className="rounded-full p-2 transition hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
          </button>

          <span className="truncate text-sm font-semibold">
            {business.name}
          </span>

          <div className="flex-1" />

          {business.phone && (
            <a
              href={`tel:${business.phone.replace(/[^\d+]/g, "")}`}
              aria-label="Llamar al negocio"
              className="rounded-full p-2 transition hover:bg-gray-100"
            >
              <Phone size={19} />
            </a>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-3 sm:px-5">
        {/* Encabezado del negocio integrado en la portada */}
        <section className="relative mt-3">
          <div className="relative h-64 overflow-hidden rounded-lg bg-gray-100 sm:h-80">
            {coverImage ? (
              <button
                type="button"
                onClick={() =>
                  openViewer(
                    uniqueGalleryImages,
                    uniqueGalleryImages.indexOf(coverImage),
                  )
                }
                className="absolute inset-0 h-full w-full"
                aria-label="Ampliar portada del negocio"
              >
                <img
                  src={coverImage}
                  alt={`Portada de ${business.name}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">
                <Store size={42} strokeWidth={1.3} />
                <span className="text-sm">
                  Bienvenido a nuestra vitrina
                </span>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

            {uniqueGalleryImages.length > 1 && (
              <button
                type="button"
                onClick={() => openViewer(uniqueGalleryImages, 0)}
                className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-black/55 px-3 py-2 text-xs font-medium text-white backdrop-blur"
              >
                <Images size={15} />
                {uniqueGalleryImages.length} fotos
              </button>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 sm:gap-4 sm:p-6">
              <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-white/80 bg-white shadow-md sm:h-20 sm:w-20">
                {business.logo ? (
                  <img
                    src={business.logo}
                    alt={`Logo de ${business.name}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Store size={30} className="text-gray-400" />
                )}
              </div>

              <div className="min-w-0 flex-1 pb-0.5 text-white">
                <p className="mb-1 text-xs font-medium text-white/80">
                  {categoryName}
                </p>

                <h1 className="break-words text-xl font-bold tracking-tight sm:text-3xl">
                  {business.name}
                </h1>

                {business.address && (
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs text-white/85 sm:text-sm">
                    <MapPin size={15} className="mt-0.5 shrink-0" />
                    <span className="line-clamp-2">
                      {business.address}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Acciones de contacto */}
          <div className="flex flex-wrap items-center gap-2 py-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-green-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-600"
              >
                <MessageCircle size={17} />
                WhatsApp
              </a>
            )}

            {business.phone && (
              <a
                href={`tel:${business.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                <Phone size={16} />
                Llamar
              </a>
            )}
          </div>
        </section>

        {/* Pestañas */}
        <nav
          className="sticky top-14 z-20 -mx-3 border-b border-gray-200 bg-white/95 px-3 backdrop-blur sm:-mx-5 sm:px-5"
          aria-label="Secciones del negocio"
        >
          <div className="flex gap-7">
            <button
              type="button"
              onClick={() => setActiveSection("principal")}
              className={`flex min-h-12 items-center gap-2 border-b-2 px-1 text-sm transition ${
                activeSection === "principal"
                  ? "border-gray-900 font-semibold text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
              aria-current={
                activeSection === "principal" ? "page" : undefined
              }
            >
              <Images size={17} />
              Principal
            </button>

            <button
              type="button"
              onClick={() => setActiveSection("about")}
              className={`flex min-h-12 items-center gap-2 border-b-2 px-1 text-sm transition ${
                activeSection === "about"
                  ? "border-gray-900 font-semibold text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
              aria-current={
                activeSection === "about" ? "page" : undefined
              }
            >
              <Store size={17} />
              Sobre nosotros
            </button>
          </div>
        </nav>

        {/* =====================================================
            SOBRE NOSOTROS
        ===================================================== */}
        {activeSection === "about" && (
          <section className="space-y-7 py-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                Conócenos
              </p>

              <h2 className="mt-1 text-2xl font-bold tracking-tight">
                Sobre nosotros
              </h2>
            </div>

            <div>
              <h3 className="text-base font-semibold">
                Nuestra historia
              </h3>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                {business.description ||
                  "Este negocio todavía no ha agregado una descripción. Puedes contactarlo para conocer más sobre sus productos y servicios."}
              </p>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-base font-semibold">
                Información del negocio
              </h3>

              <div className="mt-4 space-y-4">
                {business.address && (
                  <div className="flex items-start gap-3">
                    <div className="rounded-md bg-gray-100 p-2">
                      <MapPin size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-medium">Dirección</p>
                      <p className="mt-1 text-sm text-gray-500">
                        {business.address}
                      </p>
                    </div>
                  </div>
                )}

                {business.phone && (
                  <div className="flex items-start gap-3">
                    <div className="rounded-md bg-gray-100 p-2">
                      <Phone size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-medium">Teléfono</p>
                      <p className="mt-1 text-sm text-gray-500">
                        {business.phone}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-gray-100 p-2">
                    <Store size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-medium">Categoría</p>
                    <p className="mt-1 text-sm text-gray-500">
                      {categoryName}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700 sm:w-auto"
              >
                <MessageCircle size={18} />
                Contactar al negocio
              </a>
            )}
          </section>
        )}

        {/* =====================================================
            PRINCIPAL
        ===================================================== */}
        {activeSection === "principal" && (
          <div className="space-y-10 py-6">
            {/* Conoce nuestro espacio */}
            <section>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                    Nuestro espacio
                  </p>

                  <h2 className="mt-1 text-xl font-bold tracking-tight">
                    Conoce nuestro espacio
                  </h2>
                </div>

                {business.images && business.images.length > 0 && (
                  <span className="text-xs text-gray-400">
                    {business.images.length} fotos
                  </span>
                )}
              </div>

              {business.images && business.images.length > 0 ? (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {business.images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      onClick={() =>
                        openViewer(business.images ?? [], index)
                      }
                      className="h-36 w-52 shrink-0 overflow-hidden rounded-md bg-gray-100 sm:h-48 sm:w-72"
                      aria-label={`Ver foto ${index + 1}`}
                    >
                      <img
                        src={image}
                        alt={`${business.name}, foto ${index + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-md bg-gray-50 px-4 py-6">
                  <p className="text-sm text-gray-500">
                    Próximamente encontrarás fotos de nuestro espacio.
                  </p>
                </div>
              )}
            </section>

            {/* Catálogo: productos, platos, servicios, habitaciones y experiencias */}
            <section>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                    Descubre
                  </p>

                  <h2 className="mt-1 text-xl font-bold tracking-tight">
                    {offeringSectionTitle}
                  </h2>
                </div>

                {!offeringsLoading && offerings.length > 0 && (
                  <span className="text-sm text-gray-500">
                    {offerings.length}{" "}
                    {offerings.length === 1 ? "opción" : "opciones"}
                  </span>
                )}
              </div>

              {offeringsLoading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="animate-pulse overflow-hidden rounded-md border border-gray-100"
                    >
                      <div className="aspect-[4/3] bg-gray-100" />

                      <div className="space-y-2 p-3">
                        <div className="h-4 w-3/4 rounded bg-gray-100" />
                        <div className="h-3 w-1/2 rounded bg-gray-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : offerings.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {offerings.map((offering) => {
                    const image = offering.images[0];
                    const TypeIcon = TYPE_ICONS[offering.type];

                    const itemWhatsAppUrl = getWhatsAppUrl(
                      business.phone,
                      business.name,
                      offering.name,
                    );

                    return (
                      <article
                        key={`${offering.type}-${offering._id}`}
                        className="group overflow-hidden rounded-md border border-gray-100 bg-white transition hover:border-gray-300 hover:shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => openViewer(offering.images, 0)}
                          disabled={!image}
                          className="relative block aspect-[4/3] w-full overflow-hidden bg-gray-50 text-left"
                          aria-label={`Ver imagen de ${offering.name}`}
                        >
                          {image ? (
                            <img
                              src={image}
                              alt={offering.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-gray-300">
                              <TypeIcon size={32} strokeWidth={1.3} />
                            </div>
                          )}

                          <span className="absolute left-2 top-2 rounded-sm bg-white/90 px-2 py-1 text-[10px] font-medium text-gray-600 backdrop-blur">
                            {TYPE_BADGES[offering.type]}
                          </span>

                          {offering.images.length > 1 && (
                            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-sm bg-black/60 px-2 py-1 text-[10px] font-medium text-white">
                              <Images size={11} />
                              {offering.images.length}
                            </span>
                          )}
                        </button>

                        <div className="p-3 sm:p-4">
                          <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-gray-900">
                            {offering.name}
                          </h3>

                          {offering.description && (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-gray-500">
                              {offering.description}
                            </p>
                          )}

                          <div className="mt-3">
                            <p className="text-sm font-semibold text-gray-900">
                              {formatPrice(offering.price)}
                            </p>

                            {itemWhatsAppUrl && (
                              <a
                                href={itemWhatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-gray-200 px-2 py-2 text-xs font-medium text-gray-700 transition hover:border-gray-900 hover:bg-gray-50"
                              >
                                <MessageCircle size={14} />
                                Consultar
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-gray-200 px-5 py-8 text-center">
                  <Package
                    size={25}
                    className="mx-auto text-gray-400"
                  />

                  <p className="mt-3 text-sm font-medium text-gray-700">
                    Estamos preparando esta sección
                  </p>

                  <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-gray-500">
                    Próximamente encontrarás aquí los productos y servicios
                    de este negocio.
                  </p>
                </div>
              )}
            </section>

            {/* Promociones */}
            {promotionPosts.length > 0 && (
              <section>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                      Aprovecha
                    </p>

                    <h2 className="mt-1 text-xl font-bold tracking-tight">
                      Promociones
                    </h2>
                  </div>

                  <span className="rounded-sm bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                    {promotionPosts.length} publicadas
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {promotionPosts.map((post) => (
                    <article
                      key={post._id}
                      className="overflow-hidden border border-gray-100 bg-white"
                    >
                      {post.images?.[0] && (
                        <button
                          onClick={() => openViewer(post.images ?? [], 0)}
                          className="block aspect-[16/9] w-full overflow-hidden bg-gray-50"
                          aria-label="Ampliar imagen de promoción"
                        >
                          <img
                            src={post.images[0]}
                            alt="Promoción del negocio"
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                          />
                        </button>
                      )}

                      <div className="p-4">
                        <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
                          <Tag size={14} />
                          Promoción
                        </div>

                        {post.content && (
                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
                            {post.content}
                          </p>
                        )}

                        {post.promotionEndsAt && (
                          <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                            <CalendarDays size={14} />
                            Válida hasta {formatDate(post.promotionEndsAt)}
                          </p>
                        )}

                        {whatsappUrl && (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gray-900 hover:text-gray-600"
                          >
                            Preguntar por la promoción
                            <ChevronRight size={16} />
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Publicaciones y novedades */}
            <section>
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                  Mantente al día
                </p>

                <h2 className="mt-1 text-xl font-bold tracking-tight">
                  Publicaciones y novedades
                </h2>
              </div>

              {postsLoading ? (
                <div className="space-y-4">
                  <div className="h-32 animate-pulse rounded-md bg-gray-100" />
                  <div className="h-32 animate-pulse rounded-md bg-gray-100" />
                </div>
              ) : regularPosts.length > 0 ? (
                <div className="space-y-5">
                  {regularPosts.map((post) => (
                    <article
                      key={post._id}
                      className="overflow-hidden border-b border-gray-100 pb-5"
                    >
                      {post.images && post.images.length > 0 && (
                        <div
                          className={`grid gap-1 overflow-hidden rounded-md bg-gray-50 ${
                            post.images.length === 1
                              ? "grid-cols-1"
                              : "grid-cols-2"
                          }`}
                        >
                          {post.images.slice(0, 2).map((image, index) => (
                            <button
                              key={`${post._id}-${image}-${index}`}
                              onClick={() =>
                                openViewer(post.images ?? [], index)
                              }
                              className="aspect-[4/3] overflow-hidden"
                              aria-label={`Ampliar imagen ${index + 1} de la publicación`}
                            >
                              <img
                                src={image}
                                alt={`Imagen ${index + 1} de la publicación`}
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="pt-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-medium text-gray-500">
                            {post.type === "event" ? "Evento" : "Publicación"}
                          </span>

                          {formatDate(post.createdAt) && (
                            <span className="text-xs text-gray-400">
                              {formatDate(post.createdAt)}
                            </span>
                          )}
                        </div>

                        {post.content && (
                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
                            {post.content}
                          </p>
                        )}

                        {whatsappUrl && (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-gray-800 hover:text-gray-500"
                          >
                            <MessageCircle size={16} />
                            Contactar al negocio
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-gray-200 px-5 py-8 text-center">
                  <ImageIcon
                    size={24}
                    className="mx-auto text-gray-400"
                  />

                  <p className="mt-3 text-sm font-medium text-gray-700">
                    Todavía no hay novedades
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Vuelve pronto para descubrir lo nuevo de este negocio.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}

        <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
          Descubre y apoya los negocios locales con Vitrina Comercial.
        </footer>
      </div>

      {/* Visor de imágenes */}
      {viewer && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Visor de imágenes"
          onClick={closeViewer}
        >
          <button
            onClick={closeViewer}
            aria-label="Cerrar imagen"
            className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
          >
            <X size={23} />
          </button>

          {viewer.images.length > 1 && (
            <>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  navigateViewer(-1);
                }}
                aria-label="Imagen anterior"
                className="absolute left-3 z-10 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:left-6"
              >
                <ChevronLeft size={25} />
              </button>

              <button
                onClick={(event) => {
                  event.stopPropagation();
                  navigateViewer(1);
                }}
                aria-label="Imagen siguiente"
                className="absolute right-3 z-10 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:right-6"
              >
                <ChevronRight size={25} />
              </button>
            </>
          )}

          <img
            src={viewer.images[viewer.index]}
            alt="Imagen ampliada"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88vh] max-w-full rounded-sm object-contain"
          />

          {viewer.images.length > 1 && (
            <div className="absolute bottom-5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white backdrop-blur">
              {viewer.index + 1} / {viewer.images.length}
            </div>
          )}
        </div>
      )}
    </main>
  );
}