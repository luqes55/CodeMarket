
"use client";

import { useState } from "react";

interface PostImageGalleryProps {
  images: string[];
  authorName: string;
}

export default function PostImageGallery({
  images,
  authorName,
}: PostImageGalleryProps) {
  const [currentImage, setCurrentImage] = useState(0);

  if (!images || images.length === 0) {
    return null;
  }

  function handleTouchStart(
    event: React.TouchEvent<HTMLDivElement>,
  ) {
    const touch = event.touches[0];

    event.currentTarget.dataset.startX =
      touch.clientX.toString();
  }

  function handleTouchEnd(
    event: React.TouchEvent<HTMLDivElement>,
  ) {
    const startX = Number(
      event.currentTarget.dataset.startX,
    );

    const endX =
      event.changedTouches[0].clientX;

    const difference = startX - endX;

    if (Math.abs(difference) < 50) {
      return;
    }

    if (
      difference > 0 &&
      currentImage < images.length - 1
    ) {
      setCurrentImage((current) => current + 1);
    }

    if (
      difference < 0 &&
      currentImage > 0
    ) {
      setCurrentImage((current) => current - 1);
    }
  }

  return (
    <div className="group relative w-full overflow-hidden border-y border-gray-100 bg-gray-50">
      <div
        className="flex min-h-[280px] max-h-[650px] w-full touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={images[currentImage]}
          alt={`Imagen ${
            currentImage + 1
          } de la publicación de ${authorName}`}
          className="block max-h-[650px] w-full select-none object-contain"
          draggable={false}
        />
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/20 px-2 py-1">
          {images.map((_, index) => (
            <span
              key={index}
              className={`h-1.5 w-1.5 rounded-full transition-all ${
                index === currentImage
                  ? "bg-white"
                  : "bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
