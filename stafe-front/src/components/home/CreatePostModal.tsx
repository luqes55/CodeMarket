
"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "@clerk/nextjs";
import {
  CalendarDays,
  Image as ImageIcon,
  Loader2,
  Send,
  Store,
  User,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3001/api";

type PostType = "post" | "promotion";

type SelectedImage = {
  file: File;
  preview: string;
};

type CreatePostModalProps = {
  onClose: () => void;
  initialImagePicker?: boolean;
  businessId?: string | null;
  businessName?: string | null;
  businessImage?: string | null;
};

export default function CreatePostModal({
  onClose,
  initialImagePicker = false,
  businessId = null,
  businessName = null,
  businessImage = null,
}: CreatePostModalProps) {
  const { getToken, isSignedIn } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [content, setContent] = useState("");
  const [type, setType] = useState<PostType>("post");
  const [promotionEndsAt, setPromotionEndsAt] = useState("");
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBusinessMode = Boolean(businessId);

  // Abrir el selector de imágenes si se solicitó desde el botón de imagen.
  useEffect(() => {
    if (!initialImagePicker) return;

    const timeout = window.setTimeout(() => {
      fileInputRef.current?.click();
    }, 150);

    return () => window.clearTimeout(timeout);
  }, [initialImagePicker]);

  // Limpiar las URL temporales de las imágenes al desmontar.
  useEffect(() => {
    return () => {
      images.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
    };
    // Solo limpiar al desmontar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cerrar con Escape.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [loading, onClose]);

  function handleContentChange(
    event: ChangeEvent<HTMLTextAreaElement>,
  ) {
    const value = event.target.value;

    setContent(value);

    event.target.style.height = "auto";
    event.target.style.height =
      `${event.target.scrollHeight}px`;
  }

  function handleTypeChange(nextType: PostType) {
    setType(nextType);
    setError(null);

    if (nextType === "post") {
      setPromotionEndsAt("");
    }
  }

  function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    setError(null);

    const selected = files.filter((file) =>
      file.type.startsWith("image/"),
    );

    if (!selected.length) {
      setError("Solo puedes seleccionar archivos de imagen.");
      event.target.value = "";
      return;
    }

    const newImages = selected.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((current) => [...current, ...newImages]);

    // Permite seleccionar nuevamente los mismos archivos.
    event.target.value = "";
  }

  function removeImage(index: number) {
    setImages((current) => {
      const image = current[index];

      if (image) {
        URL.revokeObjectURL(image.preview);
      }

      return current.filter(
        (_, imageIndex) => imageIndex !== index,
      );
    });
  }

  async function uploadImages(
    token: string,
  ): Promise<string[]> {
    const urls: string[] = [];

    for (const image of images) {
      const formData = new FormData();

      formData.append("file", image.file);
      formData.append("folder", "posts");

      const response = await fetch(
        `${API_URL}/images/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ?? "No se pudo subir una imagen.",
        );
      }

      const imageUrl =
        data?.url ??
        data?.image?.url ??
        data?.data?.url;

      if (!imageUrl) {
        throw new Error(
          "El servidor no devolvió la URL de la imagen.",
        );
      }

      urls.push(imageUrl);
    }

    return urls;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (loading) return;

    const text = content.trim();

    if (!text && images.length === 0) {
      setError(
        "Escribe algo o agrega al menos una imagen.",
      );
      return;
    }

    if (!isSignedIn) {
      setError("Debes iniciar sesión para publicar.");
      return;
    }

    if (type === "promotion") {
      if (!promotionEndsAt) {
        setError(
          "Debes seleccionar la fecha límite de la promoción.",
        );
        return;
      }

      const selectedDate = new Date(
        `${promotionEndsAt}T23:59:59`,
      );

      if (
        Number.isNaN(selectedDate.getTime()) ||
        selectedDate <= new Date()
      ) {
        setError(
          "La fecha límite debe ser posterior a la fecha actual.",
        );
        return;
      }
    }

    try {
      setLoading(true);
      setError(null);

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      // 1. Subir las imágenes.
      const imageUrls = await uploadImages(token);

      // 2. Preparar la publicación.
      const payload: {
        content: string;
        type: PostType;
        images: string[];
        promotionEndsAt?: string;
        business?: string;
      } = {
        content: text,
        type,
        images: imageUrls,
      };

      // IMPORTANTE: asociar la publicación al negocio seleccionado.
      if (businessId) {
        payload.business = businessId;
      }

      if (type === "promotion") {
        payload.promotionEndsAt = new Date(
          `${promotionEndsAt}T23:59:59`,
        ).toISOString();
      }

      // 3. Enviar la publicación al backend.
      const response = await fetch(`${API_URL}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message;

        throw new Error(
          message ?? "No se pudo crear la publicación.",
        );
      }

      // Cerrar y actualizar el feed.
      onClose();
      window.location.reload();
    } catch (err) {
      console.error("Error creando publicación:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo crear la publicación.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/50"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full items-center justify-center p-2 sm:p-4">
        <div className="flex h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          {/* Encabezado */}
          <header className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Crear publicación
              </h2>

              <p className="mt-0.5 text-sm text-gray-500">
                Comparte algo con la comunidad
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              aria-label="Cerrar"
            >
              <X size={22} />
            </button>
          </header>

          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2 sm:px-8">
              {/* Identidad de publicación */}
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                {isBusinessMode ? (
                  businessImage ? (
                    <img
                      src={businessImage}
                      alt={businessName || "Negocio"}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-50 text-[#f15a24]">
                      <Store size={21} />
                    </div>
                  )
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                    <User size={21} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-xs text-gray-500">
                    Publicando como
                  </p>

                  <p className="truncate text-sm font-semibold text-gray-900">
                    {isBusinessMode
                      ? businessName || "Mi negocio"
                      : "Tu perfil personal"}
                  </p>
                </div>
              </div>

              {/* Tipo de publicación */}
              <div className="mt-7">
                <p className="mb-3 text-sm font-semibold text-gray-900">
                  ¿Qué quieres crear?
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleTypeChange("post")}
                    disabled={loading}
                    className={`rounded-xl border px-4 py-4 text-left transition ${
                      type === "post"
                        ? "border-[#f15a24] bg-orange-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        type === "post"
                          ? "text-[#f15a24]"
                          : "text-gray-900"
                      }`}
                    >
                      Publicación
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Comparte contenido con la comunidad.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTypeChange("promotion")}
                    disabled={loading}
                    className={`rounded-xl border px-4 py-4 text-left transition ${
                      type === "promotion"
                        ? "border-[#f15a24] bg-orange-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        type === "promotion"
                          ? "text-[#f15a24]"
                          : "text-gray-900"
                      }`}
                    >
                      Promoción
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Publica una oferta con fecha límite.
                    </p>
                  </button>
                </div>
              </div>

              {/* Descripción */}
              <div className="mt-7">
                <label
                  htmlFor="post-content"
                  className="mb-3 block text-sm font-semibold text-gray-900"
                >
                  Agrega una descripción
                </label>

                <textarea
                  ref={textareaRef}
                  id="post-content"
                  autoFocus={!initialImagePicker}
                  value={content}
                  onChange={handleContentChange}
                  disabled={loading}
                  placeholder={
                    type === "promotion"
                      ? "Describe tu promoción..."
                      : "¿Qué quieres compartir?"
                  }
                  rows={1}
                  className="w-full resize-none overflow-hidden rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-[16px] leading-6 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#f15a24] focus:bg-white"
                />
              </div>

              {/* Fecha límite */}
              {type === "promotion" && (
                <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-4">
                  <label
                    htmlFor="promotion-end-date"
                    className="flex items-center gap-2 text-sm font-semibold text-gray-900"
                  >
                    <CalendarDays
                      size={18}
                      className="text-[#f15a24]"
                    />
                    Fecha límite de la promoción
                  </label>

                  <p className="mt-1 text-xs text-gray-500">
                    La promoción dejará de ser visible después
                    de esta fecha.
                  </p>

                  <input
                    id="promotion-end-date"
                    type="date"
                    value={promotionEndsAt}
                    onChange={(event) =>
                      setPromotionEndsAt(event.target.value)
                    }
                    disabled={loading}
                    min={new Date()
                      .toLocaleDateString("en-CA")}
                    className="mt-3 w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-[#f15a24]"
                  />
                </div>
              )}

              {/* Imágenes */}
              <div className="mt-7">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Imágenes
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Puedes agregar todas las imágenes que necesites.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    <ImageIcon
                      size={18}
                      className="text-[#f15a24]"
                    />
                    Agregar
                  </button>
                </div>

                {images.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {images.map((image, index) => (
                      <div
                        key={`${image.file.name}-${index}`}
                        className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                      >
                        <div className="flex min-h-[220px] items-center justify-center">
                          <img
                            src={image.preview}
                            alt={`Imagen ${index + 1}`}
                            className="max-h-[500px] w-full object-contain"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          disabled={loading}
                          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80 disabled:opacity-50"
                          aria-label={`Eliminar imagen ${index + 1}`}
                        >
                          <X size={17} />
                        </button>

                        <div className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">
                          Imagen {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="flex min-h-[180px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 text-gray-400 transition hover:border-orange-300 hover:bg-orange-50/30 hover:text-[#f15a24] disabled:opacity-50"
                  >
                    <ImageIcon size={32} />

                    <span className="mt-3 text-sm font-medium">
                      Agregar imágenes
                    </span>

                    <span className="mt-1 text-xs">
                      Puedes seleccionar varias
                    </span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              {/* Errores */}
              {error && (
                <div className="mt-6 rounded-xl bg-red-50 px-4 py-3">
                  <p className="text-sm text-red-600">
                    {error}
                  </p>
                </div>
              )}
            </div>

            {/* Pie del modal */}
            <footer className="shrink-0 border-t border-gray-100 bg-white px-5 py-4 sm:px-8">
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-gray-400">
                  {type === "promotion"
                    ? "La fecha límite es obligatoria para las promociones."
                    : "Tu publicación será visible para la comunidad."}
                </p>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    (!content.trim() && images.length === 0)
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#f15a24] px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                      Publicando...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      {type === "promotion"
                        ? "Publicar promoción"
                        : "Publicar"}
                    </>
                  )}
                </button>
              </div>
            </footer>
          </form>
        </div>
      </div>
    </div>
  );
}
