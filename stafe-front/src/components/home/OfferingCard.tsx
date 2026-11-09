
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";

interface FeedBusinessImage {
  url?: string;
  publicId?: string;
}

interface FeedOffering {
  _id: string;
  type:
    | "PRODUCT"
    | "MENU_ITEM"
    | "SERVICE"
    | "ROOM"
    | "EXPERIENCE";
  name: string;
  description?: string;
  price?: number | null;
  images?: string[];
  createdAt: string;
  business?: {
    _id: string;
    name?: string;
    image?: string | FeedBusinessImage | null;
    active?: boolean;
  } | null;
}

interface OfferingCardProps {
  offering: FeedOffering;
}

const offeringLabels: Record<FeedOffering["type"], string> = {
  PRODUCT: "Producto",
  MENU_ITEM: "Menú",
  SERVICE: "Servicio",
  ROOM: "Habitación",
  EXPERIENCE: "Experiencia",
};

/**
 * Avatar del negocio.
 * Admite image como URL o como objeto { url }.
 * Si la imagen falla, muestra el icono de comercio.
 */
function BusinessAvatar({
  image,
  name,
}: {
  image: string;
  name: string;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-50">
      {image && !imageError ? (
        <img
          src={image}
          alt={`Logo de ${name}`}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <Store
          size={21}
          className="text-gray-500"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default function OfferingCard({
  offering,
}: OfferingCardProps) {
  const router = useRouter();
  const galleryRef = useRef<HTMLDivElement>(null);

  const [activeImage, setActiveImage] = useState(0);

  const business = offering.business;

  // Normalizar la imagen del negocio.
  // Admite tanto una URL como un objeto UserImage.
  const businessImage =
    typeof business?.image === "string"
      ? business.image
      : business?.image?.url || "";

  const images = (offering.images ?? []).filter(
    (image): image is string =>
      typeof image === "string" && image.trim().length > 0,
  );

  const hasMultipleImages = images.length > 1;

  const price =
    typeof offering.price === "number" &&
    Number.isFinite(offering.price)
      ? new Intl.NumberFormat("es-CO", {
          style: "currency",
          currency: "COP",
          maximumFractionDigits: 0,
        }).format(offering.price)
      : null;

  function openBusiness() {
    if (business?.name) {
      router.push(
        `/comercios/${encodeURIComponent(business.name)}`,
      );
    }
  }

  function handleCardKeyDown(
    event: React.KeyboardEvent<HTMLElement>,
  ) {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openBusiness();
    }
  }

  function handleGalleryScroll() {
    const gallery = galleryRef.current;

    if (!gallery || gallery.clientWidth === 0) return;

    const index = Math.round(
      gallery.scrollLeft / gallery.clientWidth,
    );

    setActiveImage(
      Math.max(0, Math.min(index, images.length - 1)),
    );
  }

  function goToImage(index: number) {
    const gallery = galleryRef.current;

    if (!gallery) return;

    gallery.scrollTo({
      left: index * gallery.clientWidth,
      behavior: "smooth",
    });

    setActiveImage(index);
  }

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`Ver comercio ${business?.name || ""}`}
      onClick={openBusiness}
      onKeyDown={handleCardKeyDown}
      className="group relative cursor-pointer border-b border-gray-100 bg-white outline-none transition-colors hover:bg-gray-50/30 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f15a24]"
    >
      {/* Encabezado del comercio */}
      <div className="flex items-center gap-3 px-4 py-4">
        <BusinessAvatar
          image={businessImage}
          name={business?.name || "Comercio"}
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">
            {business?.name || "Comercio"}
          </p>

          <p className="text-xs text-gray-500">
            Oferta comercial
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-[#f15a24]">
          {offeringLabels[offering.type]}
        </span>
      </div>

      {/* Galería de imágenes */}
      {images.length > 0 && (
        <div className="relative overflow-hidden bg-gray-50">
          <div
            ref={galleryRef}
            onScroll={handleGalleryScroll}
            onClick={(event) => {
              if (event.target === galleryRef.current) {
                openBusiness();
              }
            }}
            className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className="flex h-[280px] w-full shrink-0 snap-center items-center justify-center sm:h-[380px]"
              >
                <img
                  src={image}
                  alt={`${offering.name}, imagen ${index + 1}`}
                  loading={index === 0 ? "eager" : "lazy"}
                  draggable={false}
                  className="h-full w-full select-none object-contain"
                />
              </div>
            ))}
          </div>

          {/* Contador de imágenes */}
          {hasMultipleImages && (
            <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
              {activeImage + 1}/{images.length}
            </span>
          )}

          {/* Indicadores de posición */}
          {hasMultipleImages && (
            <div
              className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5"
              aria-label="Seleccionar imagen"
            >
              {images.map((image, index) => (
                <button
                  key={`${image}-dot-${index}`}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    goToImage(index);
                  }}
                  aria-label={`Ver imagen ${index + 1}`}
                  aria-current={
                    activeImage === index ? "true" : undefined
                  }
                  className={`h-2 rounded-full shadow-sm transition-all duration-200 ${
                    activeImage === index
                      ? "w-5 bg-[#f15a24]"
                      : "w-2 bg-white/80 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Información de la oferta */}
      <div className="px-4 py-4">
        <h3 className="text-base font-semibold text-gray-900">
          {offering.name}
        </h3>

        {offering.description && (
          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-600">
            {offering.description}
          </p>
        )}

        {price && (
          <p className="mt-3 text-lg font-bold text-[#f15a24]">
            {price}
          </p>
        )}
      </div>
    </article>
  );
}
