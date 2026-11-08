
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from "lucide-react";

interface PostImageGalleryProps {
  images: string[];
  authorName: string;
}

export default function PostImageGallery({
  images,
  authorName,
}: PostImageGalleryProps) {
  const [currentImage, setCurrentImage] = useState(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const touchStartX = useRef<number | null>(null);

  const validImages = images.filter(
    (image): image is string =>
      typeof image === "string" && image.trim().length > 0,
  );

  const closeViewer = useCallback(() => {
    setIsViewerOpen(false);
  }, []);

  const showPrevious = useCallback(() => {
    setCurrentImage((current) =>
      current > 0 ? current - 1 : validImages.length - 1,
    );
  }, [validImages.length]);

  const showNext = useCallback(() => {
    setCurrentImage((current) =>
      current < validImages.length - 1 ? current + 1 : 0,
    );
  }, [validImages.length]);

  const handleTouchStart = useCallback(
    (event: React.TouchEvent<HTMLElement>) => {
      touchStartX.current = event.touches[0]?.clientX ?? null;
    },
    [],
  );

  const handleTouchEnd = useCallback(
    (event: React.TouchEvent<HTMLElement>) => {
      const startX = touchStartX.current;
      touchStartX.current = null;

      if (startX === null) return;

      const endX = event.changedTouches[0]?.clientX;

      if (endX === undefined) return;

      const difference = startX - endX;

      if (Math.abs(difference) < 50) return;

      if (difference > 0) {
        showNext();
      } else {
        showPrevious();
      }
    },
    [showNext, showPrevious],
  );

  useEffect(() => {
    if (!isViewerOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isViewerOpen, closeViewer, showPrevious, showNext]);

  useEffect(() => {
    if (validImages.length === 0) {
      setCurrentImage(0);
      return;
    }

    setCurrentImage((current) =>
      Math.min(current, validImages.length - 1),
    );
  }, [validImages.length]);

  if (validImages.length === 0) return null;

  return (
    <>
      {/* Galería de la publicación */}
      <div className="group relative w-full overflow-hidden border-y border-gray-100 bg-gray-50">
        <button
          type="button"
          onClick={() => setIsViewerOpen(true)}
          className="relative flex min-h-[280px] max-h-[650px] w-full items-center justify-center touch-pan-y"
          aria-label={`Ampliar imagen ${currentImage + 1}`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            src={validImages[currentImage]}
            alt={`Imagen ${currentImage + 1} de la publicación de ${authorName}`}
            className="block max-h-[650px] w-full select-none object-contain"
            draggable={false}
          />

          <span className="absolute bottom-3 right-3 rounded-full bg-black/55 p-2 text-white opacity-80 transition group-hover:opacity-100">
            <ZoomIn size={19} />
          </span>
        </button>

        {validImages.length > 1 && (
          <>
            <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
              {currentImage + 1}/{validImages.length}
            </span>

            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/40 px-2 py-1">
              {validImages.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentImage(index)}
                  aria-label={`Ver imagen ${index + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    index === currentImage
                      ? "w-4 bg-white"
                      : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Visor de imagen ampliada */}
      {isViewerOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-3 sm:p-6"
          onClick={closeViewer}
          role="dialog"
          aria-modal="true"
          aria-label="Visor de imágenes de la publicación"
        >
          {/* Cerrar */}
          <button
            type="button"
            onClick={closeViewer}
            aria-label="Cerrar imagen ampliada"
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={25} />
          </button>

          {/* Contador */}
          {validImages.length > 1 && (
            <span className="absolute left-4 top-5 z-20 rounded-full bg-white/15 px-3 py-1.5 text-sm text-white">
              {currentImage + 1} / {validImages.length}
            </span>
          )}

          {/* Imagen ampliada con soporte táctil */}
          <img
            src={validImages[currentImage]}
            alt={`Imagen ampliada ${currentImage + 1} de ${authorName}`}
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            draggable={false}
            className="max-h-[88vh] max-w-full select-none object-contain"
          />

          {/* Navegación */}
          {validImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Imagen anterior"
                className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:left-5"
              >
                <ChevronLeft size={28} />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Imagen siguiente"
                className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:right-5"
              >
                <ChevronRight size={28} />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
