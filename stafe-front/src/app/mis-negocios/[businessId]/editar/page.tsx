
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { apiFetch } from "@/lib/api";

type Category = {
  _id: string;
  name: string;
};

type Business = {
  _id: string;
  name: string;
  description: string;
  phone: string;
  address: string;
  category: string | { _id: string; name: string };
  logo?: string;
  coverImage?: string;
  images?: string[];
};

type UploadedImage = {
  url: string;
};

export default function EditBusinessPage() {
  const params = useParams();
  const router = useRouter();
  const { getToken } = useAuth();

  const businessId = params.businessId as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    phone: "",
    address: "",
    category: "",
  });

  const [logoUrl, setLogoUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);

  const [logoPreview, setLogoPreview] = useState("");
  const [coverPreview, setCoverPreview] = useState("");
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

  // Cargar datos actuales del negocio y las categorías.
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const token = await getToken();

        const [business, categoryData] = await Promise.all([
          apiFetch<Business>(
            token,
            `/businesses/${businessId}`,
          ),
          apiFetch<Category[]>(token, "/categories"),
        ]);

        if (cancelled) return;

        setCategories(categoryData);

        setForm({
          name: business.name ?? "",
          description: business.description ?? "",
          phone: business.phone ?? "",
          address: business.address ?? "",
          category:
            typeof business.category === "string"
              ? business.category
              : business.category?._id ?? "",
        });

        setLogoUrl(business.logo ?? "");
        setCoverUrl(business.coverImage ?? "");
        setGallery(business.images ?? []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar el negocio.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (businessId) loadData();

    return () => {
      cancelled = true;
    };
  }, [businessId, getToken]);

  // Crear vistas previas de archivos seleccionados y liberar sus URL.
  useEffect(() => {
    if (!logoFile) {
      setLogoPreview("");
      return;
    }

    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview("");
      return;
    }

    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  useEffect(() => {
    const urls = galleryFiles.map((file) =>
      URL.createObjectURL(file),
    );

    setGalleryPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galleryFiles]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function validateImage(file: File): boolean {
    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen válido.");
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Cada imagen debe pesar máximo 10 MB.");
      return false;
    }

    return true;
  }

  async function uploadImage(
    token: string | null,
    file: File,
    folder: string,
  ): Promise<string> {
    const data = new FormData();
    data.append("file", file);
    data.append("folder", folder);

    const uploaded = await apiFetch<UploadedImage>(
      token,
      "/images/upload",
      {
        method: "POST",
        body: data,
      },
    );

    return uploaded.url;
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!form.name.trim() || !form.category) {
      setError("El nombre y la categoría son obligatorios.");
      return;
    }

    if (gallery.length + galleryFiles.length > 20) {
      setError("La galería admite máximo 20 imágenes.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = await getToken();

      let nextLogo = logoUrl;
      let nextCover = coverUrl;
      let nextGallery = [...gallery];

      // Subir únicamente las imágenes nuevas o reemplazadas.
      if (logoFile) {
        nextLogo = await uploadImage(
          token,
          logoFile,
          "businesses/logos",
        );
      }

      if (coverFile) {
        nextCover = await uploadImage(
          token,
          coverFile,
          "businesses/covers",
        );
      }

      if (galleryFiles.length > 0) {
        const uploadedGallery = await Promise.all(
          galleryFiles.map((file) =>
            uploadImage(token, file, "businesses/gallery"),
          ),
        );

        nextGallery = [...nextGallery, ...uploadedGallery];
      }

      await apiFetch(
        token,
        `/businesses/${businessId}`,
        {
          method: "PUT",
          body: JSON.stringify({
            ...form,
            logo: nextLogo,
            coverImage: nextCover,
            images: nextGallery,
          }),
        },
      );

      router.push(`/mis-negocios/${businessId}/admin`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el negocio.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        Cargando información del negocio...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-24">
      <div>
        <h1 className="text-2xl font-bold">
          Actualizar negocio
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Edita la información y las imágenes de tu negocio.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Información general */}
        <section className="space-y-4 rounded-xl border p-4">
          <h2 className="font-semibold">Información general</h2>

          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium">
              Nombre del negocio
            </label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium"
            >
              Descripción
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium">
              Teléfono
            </label>
            <input
              id="phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label htmlFor="address" className="mb-1 block text-sm font-medium">
              Dirección
            </label>
            <input
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-sm font-medium"
            >
              Categoría
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3"
            >
              <option value="">Selecciona una categoría</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Logo */}
        <section className="space-y-3 rounded-xl border p-4">
          <h2 className="font-semibold">Logo del negocio</h2>

          {(logoPreview || logoUrl) && (
            <img
              src={logoPreview || logoUrl}
              alt="Logo del negocio"
              className="h-28 w-28 rounded-xl border object-cover"
            />
          )}

          <label className="block text-sm font-medium">
            {logoUrl ? "Reemplazar logo" : "Agregar logo"}
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file && validateImage(file)) {
                setLogoFile(file);
              }

              event.target.value = "";
            }}
            className="block w-full text-sm"
          />

          {logoFile && (
            <button
              type="button"
              onClick={() => setLogoFile(null)}
              className="text-sm text-red-600"
            >
              Cancelar cambio de logo
            </button>
          )}
        </section>

        {/* Portada */}
        <section className="space-y-3 rounded-xl border p-4">
          <h2 className="font-semibold">Portada</h2>

          {(coverPreview || coverUrl) && (
            <img
              src={coverPreview || coverUrl}
              alt="Portada del negocio"
              className="h-48 w-full rounded-xl border object-cover"
            />
          )}

          <label className="block text-sm font-medium">
            {coverUrl ? "Reemplazar portada" : "Agregar portada"}
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file && validateImage(file)) {
                setCoverFile(file);
              }

              event.target.value = "";
            }}
            className="block w-full text-sm"
          />

          {coverFile && (
            <button
              type="button"
              onClick={() => setCoverFile(null)}
              className="text-sm text-red-600"
            >
              Cancelar cambio de portada
            </button>
          )}
        </section>

        {/* Galería */}
        <section className="space-y-4 rounded-xl border p-4">
          <div>
            <h2 className="font-semibold">Galería de imágenes</h2>
            <p className="mt-1 text-sm text-gray-500">
              Conserva las imágenes que quieras y agrega otras.
              Máximo 20 imágenes.
            </p>
          </div>

          {gallery.length + galleryFiles.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {gallery.map((url, index) => (
                <div key={`${url}-${index}`} className="relative">
                  <img
                    src={url}
                    alt={`Imagen de galería ${index + 1}`}
                    className="h-32 w-full rounded-lg border object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGallery((previous) =>
                        previous.filter((_, i) => i !== index),
                      )
                    }
                    aria-label={`Quitar imagen ${index + 1}`}
                    className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-sm text-red-600 shadow"
                  >
                    Quitar
                  </button>
                </div>
              ))}

              {galleryPreviews.map((url, index) => (
                <div key={url} className="relative">
                  <img
                    src={url}
                    alt={`Nueva imagen ${index + 1}`}
                    className="h-32 w-full rounded-lg border object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryFiles((previous) =>
                        previous.filter((_, i) => i !== index),
                      )
                    }
                    aria-label={`Cancelar imagen nueva ${index + 1}`}
                    className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-sm text-red-600 shadow"
                  >
                    Quitar
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              Todavía no hay imágenes en la galería.
            </p>
          )}

          <label className="block text-sm font-medium">
            Agregar imágenes
          </label>

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => {
              const selected = Array.from(event.target.files ?? []);
              event.target.value = "";

              const validFiles = selected.filter((file) =>
                validateImage(file),
              );

              setGalleryFiles((previous) => [
                ...previous,
                ...validFiles,
              ].slice(0, Math.max(0, 20 - gallery.length)));
            }}
            className="block w-full text-sm"
          />
        </section>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() =>
              router.push(`/mis-negocios/${businessId}/admin`)
            }
            disabled={saving}
            className="flex-1 rounded-lg border px-4 py-3 font-medium"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-lg bg-black px-4 py-3 font-medium text-white disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </main>
  );
}
