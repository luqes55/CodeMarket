
"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  MessageCircle,
} from "lucide-react";
import { User } from "@/types/user";

interface PublicProfileHeaderProps {
  user: User;
}

type ImageViewer =
  | {
      type: "avatar" | "cover";
      url: string;
      alt: string;
    }
  | null;

export default function PublicProfileHeader({
  user,
}: PublicProfileHeaderProps) {
  const [imageViewer, setImageViewer] =
    useState<ImageViewer>(null);

  function openImageViewer(
    type: "avatar" | "cover",
  ) {
    if (
      type === "avatar" &&
      user.avatar?.url
    ) {
      setImageViewer({
        type: "avatar",
        url: user.avatar.url,
        alt: `Avatar de ${user.name}`,
      });

      return;
    }

    if (
      type === "cover" &&
      user.coverImage?.url
    ) {
      setImageViewer({
        type: "cover",
        url: user.coverImage.url,
        alt: "Portada del perfil",
      });
    }
  }

  function closeImageViewer() {
    setImageViewer(null);
  }

  function contactWhatsApp() {
    if (!user.phone) {
      return;
    }

    const phone = user.phone.replace(/\D/g, "");
    const message = encodeURIComponent(
      "Hola, vengo del Market Santa Fe.",
    );

    window.open(
      `https://wa.me/${phone}?text=${message}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (
        event.key === "Escape" &&
        imageViewer
      ) {
        closeImageViewer();
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [imageViewer]);

  return (
    <>
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {/* Portada */}
        <div className="relative h-48 sm:h-56">
          {user.coverImage?.url ? (
            <button
              type="button"
              onClick={() =>
                openImageViewer("cover")
              }
              className="group absolute inset-0 h-full w-full cursor-zoom-in"
              aria-label="Ver portada en grande"
            >
              <img
                src={user.coverImage.url}
                alt="Portada del perfil"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />

              <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-sm font-medium text-white opacity-0 transition group-hover:bg-black/20 group-hover:opacity-100">
                Ver imagen
              </span>
            </button>
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-slate-800 to-slate-600" />
          )}
        </div>

        {/* Información */}
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="relative z-10 -mt-12">
            {user.avatar?.url ? (
              <button
                type="button"
                onClick={() =>
                  openImageViewer("avatar")
                }
                className="group relative flex h-24 w-24 cursor-zoom-in items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white shadow"
                aria-label="Ver avatar en grande"
              >
                <img
                  src={user.avatar.url}
                  alt={`Avatar de ${user.name}`}
                  className="h-full w-full object-cover"
                />

                <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                  Ver
                </span>
              </button>
            ) : (
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-white shadow">
                <img
                  src="/images/default-avatar.jfif"
                  alt={`Avatar genérico de ${user.name}`}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Nombre + Contactar */}
          <div className="mt-3 flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="truncate text-2xl font-bold text-gray-900">
                {user.name}
              </h1>

              {user.isVerified && (
                <BadgeCheck
                  className="size-6 shrink-0 text-[#13c4c9]"
                  aria-label="Usuario verificado"
                />
              )}
            </div>

            {user.phone && (
              <button
                type="button"
                onClick={contactWhatsApp}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#20bd5a]"
              >
                <MessageCircle className="size-5" />
                <span className="hidden sm:inline">
                  Contactar
                </span>
              </button>
            )}
          </div>

          {/* Username */}
          {user.userName && (
            <p className="mt-1 text-sm text-gray-500">
              @{user.userName}
            </p>
          )}

          {/* Correo */}
          {user.email && (
            <p className="mt-1 text-sm text-gray-500">
              {user.email}
            </p>
          )}
        </div>
      </section>

      {/* Visor de imágenes */}
      {imageViewer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={closeImageViewer}
        >
          <button
            type="button"
            onClick={closeImageViewer}
            className="absolute right-6 top-6 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-3xl text-white transition hover:bg-black/80"
            aria-label="Cerrar imagen"
          >
            ×
          </button>

          <div
            className="flex h-full w-full items-center justify-center"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <img
              src={imageViewer.url}
              alt={imageViewer.alt}
              className="max-h-[95vh] max-w-[95vw] object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
