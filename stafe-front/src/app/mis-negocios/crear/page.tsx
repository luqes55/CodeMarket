
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Image as ImageIcon,
  LoaderCircle,
  MapPin,
  Phone,
  Plus,
  Store,
  Trash2,
  Upload,
  X,
  Clock,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type CategoryField = {
  name?: string;
  key?: string;
  label: string;
  type?: string;
  required?: boolean;
  options?: string[];
  placeholder?: string;
};

type Category = {
  _id: string;
  name: string;
  description?: string;
  businessFields?: CategoryField[];
  itemFields?: CategoryField[];
  itemLabel?: string;
  modules?: string[];
};

type BusinessResponse = {
  _id?: string;
  id?: string;
  business?: {
    _id?: string;
    id?: string;
  };
  data?: {
    _id?: string;
    id?: string;
    business?: {
      _id?: string;
      id?: string;
    };
  };
};

type SelectedImage = {
  file: File;
  preview: string;
};

type BusinessImages = {
  logo: SelectedImage | null;
  coverImage: SelectedImage | null;
  images: SelectedImage[];
};

type FormValues = {
  name: string;
  description: string;
  phone: string;
  address: string;
  category: string;
};

type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type TimeRange = {
  open: string;
  close: string;
};

type BusinessDayHours = {
  day: DayKey;
  closed: boolean;
  intervals: TimeRange[];
};

const MAX_GALLERY_IMAGES = 20;

const DAYS: { key: DayKey; label: string }[] = [
  { key: "monday", label: "Lunes" },
  { key: "tuesday", label: "Martes" },
  { key: "wednesday", label: "Miércoles" },
  { key: "thursday", label: "Jueves" },
  { key: "friday", label: "Viernes" },
  { key: "saturday", label: "Sábado" },
  { key: "sunday", label: "Domingo" },
];

const INITIAL_BUSINESS_HOURS: BusinessDayHours[] = DAYS.map(
  ({ key }) => ({
    day: key,
    closed: false,
    intervals: [{ open: "08:00", close: "18:00" }],
  }),
);

const initialForm: FormValues = {
  name: "",
  description: "",
  phone: "",
  address: "",
  category: "",
};

const initialImages: BusinessImages = {
  logo: null,
  coverImage: null,
  images: [],
};

function normalizeCategories(data: unknown): Category[] {
  if (Array.isArray(data)) {
    return data as Category[];
  }

  if (!data || typeof data !== "object") {
    return [];
  }

  const response = data as Record<string, unknown>;

  for (const key of ["categories", "data", "items", "results"]) {
    const value = response[key];

    if (Array.isArray(value)) {
      return value as Category[];
    }

    if (value && typeof value === "object") {
      const nested = normalizeCategories(value);

      if (nested.length > 0) {
        return nested;
      }
    }
  }

  return [];
}

function getBusinessId(response: BusinessResponse): string | undefined {
  return (
    response?._id ||
    response?.id ||
    response?.business?._id ||
    response?.business?.id ||
    response?.data?._id ||
    response?.data?.id ||
    response?.data?.business?._id ||
    response?.data?.business?.id
  );
}

function getFieldKey(field: CategoryField): string {
  return field.name || field.key || "";
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Ocurrió un error inesperado. Intenta nuevamente.";
}

export default function CrearNegocioPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState<FormValues>(initialForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customFields, setCustomFields] = useState<Record<string, unknown>>(
    {},
  );
  const [businessImages, setBusinessImages] =
    useState<BusinessImages>(initialImages);
  const [businessHours, setBusinessHours] = useState<BusinessDayHours[]>(
    INITIAL_BUSINESS_HOURS,
  );

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const selectedCategory = useMemo(
    () => categories.find((category) => category._id === form.category),
    [categories, form.category],
  );

  const categoryFields = selectedCategory?.businessFields ?? [];

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current.clear();
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      router.push("/");
    }
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        setLoadingCategories(true);

        const token = await getToken();

        if (!token) {
          throw new Error("No se pudo obtener la sesión del usuario.");
        }

        const response = await apiFetch<unknown>(token, "/categories");
        const result = normalizeCategories(response);

        if (!cancelled) {
          setCategories(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            `No fue posible cargar las categorías. ${getErrorMessage(err)}`,
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingCategories(false);
        }
      }
    }

    if (isLoaded && isSignedIn) {
      void loadCategories();
    }

    return () => {
      cancelled = true;
    };
  }, [getToken, isLoaded, isSignedIn]);

  function createPreview(file: File): SelectedImage {
    const preview = URL.createObjectURL(file);
    previewUrlsRef.current.add(preview);

    return { file, preview };
  }

  function releasePreview(image: SelectedImage | null) {
    if (!image) return;

    URL.revokeObjectURL(image.preview);
    previewUrlsRef.current.delete(image.preview);
  }

  function handleFormChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  function handleCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    const categoryId = event.target.value;

    setForm((current) => ({
      ...current,
      category: categoryId,
    }));

    setCustomFields({});
    setError("");
    setSuccess("");
  }

  function handleCustomFieldChange(key: string, value: unknown) {
    setCustomFields((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  }

  function handleSingleImageChange(
    event: ChangeEvent<HTMLInputElement>,
    field: "logo" | "coverImage",
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen válido.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Cada imagen puede pesar máximo 10 MB.");
      return;
    }

    const image = createPreview(file);

    setBusinessImages((current) => {
      releasePreview(current[field]);

      return {
        ...current,
        [field]: image,
      };
    });

    setError("");
    setSuccess("");
  }

  function handleGalleryChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (files.length === 0) return;

    const validFiles = files.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 10 * 1024 * 1024,
    );

    if (validFiles.length !== files.length) {
      setError(
        "Algunos archivos no se agregaron. Selecciona imágenes de máximo 10 MB.",
      );
    } else {
      setError("");
    }

    setBusinessImages((current) => {
      const available = MAX_GALLERY_IMAGES - current.images.length;

      if (available <= 0) {
        setError(`La galería permite máximo ${MAX_GALLERY_IMAGES} imágenes.`);
        return current;
      }

      const acceptedFiles = validFiles.slice(0, available);
      const rejectedCount = validFiles.length - acceptedFiles.length;
      const newImages = acceptedFiles.map(createPreview);

      if (rejectedCount > 0) {
        setError(
          `Solo se agregaron ${acceptedFiles.length} imágenes. La galería permite máximo ${MAX_GALLERY_IMAGES}.`,
        );
      }

      return {
        ...current,
        images: [...current.images, ...newImages],
      };
    });

    setSuccess("");
  }

  function removeBusinessImage(field: "logo" | "coverImage") {
    setBusinessImages((current) => {
      releasePreview(current[field]);

      return {
        ...current,
        [field]: null,
      };
    });

    setError("");
  }

  function removeGalleryImage(index: number) {
    setBusinessImages((current) => {
      const image = current.images[index];
      releasePreview(image);

      return {
        ...current,
        images: current.images.filter((_, i) => i !== index),
      };
    });

    setError("");
  }

  function toggleDayClosed(day: DayKey, closed: boolean) {
    setBusinessHours((current) =>
      current.map((item) =>
        item.day === day ? { ...item, closed } : item,
      ),
    );

    setError("");
  }

  function updateTime(
    day: DayKey,
    index: number,
    field: keyof TimeRange,
    value: string,
  ) {
    setBusinessHours((current) =>
      current.map((item) => {
        if (item.day !== day) return item;

        return {
          ...item,
          intervals: item.intervals.map((interval, i) =>
            i === index ? { ...interval, [field]: value } : interval,
          ),
        };
      }),
    );

    setError("");
  }

  function addTimeInterval(day: DayKey) {
    setBusinessHours((current) =>
      current.map((item) => {
        if (item.day !== day || item.intervals.length >= 2) {
          return item;
        }

        return {
          ...item,
          intervals: [
            ...item.intervals,
            { open: "14:00", close: "18:00" },
          ],
        };
      }),
    );
  }

  function removeTimeInterval(day: DayKey, index: number) {
    setBusinessHours((current) =>
      current.map((item) => {
        if (item.day !== day) return item;

        return {
          ...item,
          intervals: item.intervals.filter((_, i) => i !== index),
        };
      }),
    );
  }

  function validateBusinessHours(): string | null {
    for (const item of businessHours) {
      if (item.closed) continue;

      const label = DAYS.find((day) => day.key === item.day)?.label;

      if (item.intervals.length === 0) {
        return `Configura al menos una jornada para ${label}.`;
      }

      for (const interval of item.intervals) {
        if (!interval.open || !interval.close) {
          return `Completa las horas de apertura y cierre de ${label}.`;
        }

        if (interval.open >= interval.close) {
          return `En ${label}, la hora de cierre debe ser posterior a la apertura.`;
        }
      }

      if (item.intervals.length === 2) {
        const [first, second] = item.intervals;

        if (
          first.open >= first.close ||
          second.open >= second.close ||
          first.close > second.open
        ) {
          return `Las jornadas de ${label} deben estar en orden y no pueden superponerse.`;
        }
      }
    }

    return null;
  }

  async function uploadBusinessImage(
    token: string,
    image: SelectedImage,
    folder: string,
  ): Promise<string> {
    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api"
    ).replace(/\/$/, "");

    const formData = new FormData();
    formData.append("file", image.file);
    formData.append("folder", folder);

    const response = await fetch(`${apiUrl}/images/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    let data: Record<string, unknown>;

    try {
      data = await response.json();
    } catch {
      throw new Error("El servidor devolvió una respuesta de imagen inválida.");
    }

    if (!response.ok) {
      const message =
        typeof data.message === "string"
          ? data.message
          : "No fue posible subir una imagen.";

      throw new Error(message);
    }

    const nestedImage =
      data.image && typeof data.image === "object"
        ? (data.image as Record<string, unknown>)
        : undefined;

    const nestedData =
      data.data && typeof data.data === "object"
        ? (data.data as Record<string, unknown>)
        : undefined;

    const url =
      data.url ??
      nestedImage?.url ??
      nestedData?.url ??
      (nestedData?.image && typeof nestedData.image === "object"
        ? (nestedData.image as Record<string, unknown>).url
        : undefined);

    if (typeof url !== "string" || !url) {
      throw new Error(
        "La imagen se subió, pero el servidor no devolvió una URL válida.",
      );
    }

    return url;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!isLoaded || !isSignedIn) {
      setError("Debes iniciar sesión para registrar un negocio.");
      return;
    }

    if (!form.name.trim()) {
      setError("El nombre del negocio es obligatorio.");
      return;
    }

    if (!form.category) {
      setError("Selecciona una categoría para el negocio.");
      return;
    }

    for (const field of categoryFields) {
      const key = getFieldKey(field);

      if (!key || !field.required) continue;

      const value = customFields[key];

      if (
        value === undefined ||
        value === null ||
        (typeof value === "string" && !value.trim())
      ) {
        setError(`El campo "${field.label}" es obligatorio.`);
        return;
      }
    }

    const hoursError = validateBusinessHours();

    if (hoursError) {
      setError(hoursError);
      return;
    }

    try {
      setSubmitting(true);

      const token = await getToken();

      if (!token) {
        throw new Error("No se pudo obtener la sesión del usuario.");
      }

      const logoUrl = businessImages.logo
        ? await uploadBusinessImage(
            token,
            businessImages.logo,
            "businesses/logos",
          )
        : undefined;

      const coverImageUrl = businessImages.coverImage
        ? await uploadBusinessImage(
            token,
            businessImages.coverImage,
            "businesses/covers",
          )
        : undefined;

      const galleryUrls: string[] = [];

      for (const image of businessImages.images) {
        const url = await uploadBusinessImage(
          token,
          image,
          "businesses/gallery",
        );

        galleryUrls.push(url);
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        category: form.category,
        customFields,
        businessHours,
        ...(logoUrl ? { logo: logoUrl } : {}),
        ...(coverImageUrl ? { coverImage: coverImageUrl } : {}),
        images: galleryUrls,
      };

      const response = await apiFetch<BusinessResponse>(
        token,
        "/businesses",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );

      const businessId = getBusinessId(response);

      if (businessId) {
        router.push(`/mis-negocios/${businessId}/admin`);
        return;
      }

      setSuccess(
        "El negocio se creó, pero no se recibió su identificador. Puedes consultarlo en Mis negocios.",
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (!isLoaded || loadingCategories) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="flex items-center gap-3 text-slate-600">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          <span>Cargando formulario...</span>
        </div>
      </main>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>

        <header className="mb-8">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <Store className="h-7 w-7" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Registra tu negocio
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Presenta tu negocio en Vitrina Comercial. Completa la información,
            configura tu horario, agrega imágenes y selecciona la categoría
            que mejor lo representa.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Building2 className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Información del negocio
                </h2>
                <p className="text-sm text-slate-500">
                  Los datos principales de tu establecimiento.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Nombre del negocio *
                </label>

                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  required
                  maxLength={120}
                  placeholder="Ej. Café del Parque"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Descripción
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  rows={4}
                  maxLength={2000}
                  placeholder="Cuéntales a tus clientes qué ofreces y qué hace especial tu negocio..."
                  className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.description.length}/2000
                </p>
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Categoría *
                </label>

                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleCategoryChange}
                  required
                  disabled={categories.length === 0}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                >
                  <option value="">
                    {categories.length > 0
                      ? "Selecciona una categoría"
                      : "No hay categorías disponibles"}
                  </option>

                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                {selectedCategory?.description && (
                  <p className="mt-2 text-xs text-slate-500">
                    {selectedCategory.description}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <MapPin className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Contacto y ubicación
                </h2>
                <p className="text-sm text-slate-500">
                  Información para que tus clientes puedan encontrarte.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  <Phone className="h-4 w-4 text-slate-400" />
                  Teléfono
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleFormChange}
                  maxLength={30}
                  placeholder="Ej. 3001234567"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Dirección
                </label>

                <input
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleFormChange}
                  maxLength={250}
                  placeholder="Ej. Calle 10 # 5-20"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          </section>

          {/* Horario de atención */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Clock className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Horario de atención
                </h2>
                <p className="text-sm text-slate-500">
                  Configura los días y las horas en que atiendes a tus clientes.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {businessHours.map((item) => {
                const dayLabel =
                  DAYS.find((day) => day.key === item.day)?.label ??
                  item.day;

                return (
                  <div
                    key={item.day}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-medium text-slate-800">
                        {dayLabel}
                      </span>

                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={item.closed}
                          onChange={(event) =>
                            toggleDayClosed(item.day, event.target.checked)
                          }
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        Cerrado
                      </label>
                    </div>

                    {!item.closed && (
                      <div className="mt-4 space-y-3">
                        {item.intervals.map((interval, index) => (
                          <div
                            key={`${item.day}-${index}`}
                            className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
                          >
                            <div>
                              <label
                                htmlFor={`${item.day}-open-${index}`}
                                className="mb-1 block text-xs text-slate-500"
                              >
                                {index === 0
                                  ? "Apertura"
                                  : "Segunda apertura"}
                              </label>

                              <input
                                id={`${item.day}-open-${index}`}
                                type="time"
                                value={interval.open}
                                onChange={(event) =>
                                  updateTime(
                                    item.day,
                                    index,
                                    "open",
                                    event.target.value,
                                  )
                                }
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor={`${item.day}-close-${index}`}
                                className="mb-1 block text-xs text-slate-500"
                              >
                                Cierre
                              </label>

                              <input
                                id={`${item.day}-close-${index}`}
                                type="time"
                                value={interval.close}
                                onChange={(event) =>
                                  updateTime(
                                    item.day,
                                    index,
                                    "close",
                                    event.target.value,
                                  )
                                }
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                              />
                            </div>

                            {item.intervals.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  removeTimeInterval(item.day, index)
                                }
                                aria-label={`Eliminar jornada ${index + 1} de ${dayLabel}`}
                                className="inline-flex items-center justify-center rounded-lg p-2.5 text-red-600 transition hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ))}

                        {item.intervals.length < 2 && (
                          <button
                            type="button"
                            onClick={() => addTimeInterval(item.day)}
                            className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                          >
                            <Plus className="h-4 w-4" />
                            Agregar otra jornada
                          </button>
                        )}
                      </div>
                    )}

                    {item.closed && (
                      <p className="mt-2 text-sm text-slate-500">
                        Este negocio no atenderá al público este día.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Imágenes del negocio */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ImageIcon className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Imágenes del negocio
                </h2>
                <p className="text-sm text-slate-500">
                  Personaliza la presentación de tu establecimiento.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Logo del negocio
                </label>

                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
                    {businessImages.logo ? (
                      <img
                        src={businessImages.logo.preview}
                        alt="Vista previa del logo"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Store className="h-8 w-8" />
                        <span className="text-xs">Sin logo</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <Upload className="h-4 w-4" />
                        {businessImages.logo ? "Cambiar logo" : "Subir logo"}
                      </button>

                      {businessImages.logo && (
                        <button
                          type="button"
                          onClick={() => removeBusinessImage("logo")}
                          className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                          Quitar
                        </button>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Formatos de imagen compatibles. Máximo 10 MB.
                    </p>

                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) =>
                        handleSingleImageChange(event, "logo")
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Imagen de portada
                </label>

                <div className="relative flex min-h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
                  {businessImages.coverImage ? (
                    <>
                      <img
                        src={businessImages.coverImage.preview}
                        alt="Vista previa de la portada"
                        className="absolute inset-0 h-full w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeBusinessImage("coverImage")}
                        aria-label="Quitar portada"
                        className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-red-600 shadow transition hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-3 p-6 text-center">
                      <ImageIcon className="h-9 w-9 text-slate-400" />

                      <div>
                        <p className="text-sm font-medium text-slate-700">
                          Agrega una portada
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Una imagen horizontal funciona mejor.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                      >
                        <Upload className="h-4 w-4" />
                        Seleccionar portada
                      </button>
                    </div>
                  )}
                </div>

                {businessImages.coverImage && (
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Cambiar portada
                  </button>
                )}

                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) =>
                    handleSingleImageChange(event, "coverImage")
                  }
                />
              </div>

              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Galería de imágenes
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
                      Muestra tus productos, instalaciones o servicios.
                    </p>
                  </div>

                  <span className="text-xs font-medium text-slate-500">
                    {businessImages.images.length}/{MAX_GALLERY_IMAGES}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {businessImages.images.map((image, index) => (
                    <div
                      key={image.preview}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <img
                        src={image.preview}
                        alt={`Imagen de galería ${index + 1}`}
                        className="h-full w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeGalleryImage(index)}
                        aria-label={`Quitar imagen ${index + 1}`}
                        className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-red-600 shadow transition hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                  {businessImages.images.length < MAX_GALLERY_IMAGES && (
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Plus className="h-7 w-7" />
                      <span className="text-xs font-medium">
                        Agregar imágenes
                      </span>
                    </button>
                  )}
                </div>

                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleGalleryChange}
                />

                <p className="mt-3 text-xs text-slate-500">
                  Puedes seleccionar varias imágenes a la vez. Máximo 20
                  imágenes y 10 MB por archivo.
                </p>
              </div>
            </div>
          </section>

          {/* Campos dinámicos de la categoría */}
          {selectedCategory && categoryFields.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6">
                <h2 className="font-semibold text-slate-900">
                  Información adicional
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Completa los datos específicos de la categoría{" "}
                  {selectedCategory.name}.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {categoryFields.map((field, index) => {
                  const key = getFieldKey(field);

                  if (!key) return null;

                  const fieldType = (field.type || "text").toLowerCase();
                  const value = customFields[key];

                  const commonProps = {
                    id: `custom-${key}`,
                    name: key,
                    required: Boolean(field.required),
                    placeholder: field.placeholder || field.label,
                    className:
                      "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100",
                  };

                  return (
                    <div
                      key={`${key}-${index}`}
                      className={
                        fieldType === "textarea" ? "sm:col-span-2" : ""
                      }
                    >
                      <label
                        htmlFor={`custom-${key}`}
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        {field.label}
                        {field.required ? " *" : ""}
                      </label>

                      {fieldType === "textarea" ? (
                        <textarea
                          {...commonProps}
                          rows={3}
                          value={String(value ?? "")}
                          onChange={(event) =>
                            handleCustomFieldChange(key, event.target.value)
                          }
                        />
                      ) : fieldType === "select" ? (
                        <select
                          {...commonProps}
                          value={String(value ?? "")}
                          onChange={(event) =>
                            handleCustomFieldChange(key, event.target.value)
                          }
                        >
                          <option value="">Selecciona una opción</option>
                          {(field.options ?? []).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : fieldType === "checkbox" ||
                        fieldType === "boolean" ? (
                        <label className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
                          <input
                            id={`custom-${key}`}
                            type="checkbox"
                            checked={Boolean(value)}
                            onChange={(event) =>
                              handleCustomFieldChange(
                                key,
                                event.target.checked,
                              )
                            }
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          {field.placeholder || field.label}
                        </label>
                      ) : (
                        <input
                          {...commonProps}
                          type={
                            ["text", "number", "email", "tel", "url", "date"].includes(
                              fieldType,
                            )
                              ? fieldType
                              : "text"
                          }
                          value={String(value ?? "")}
                          onChange={(event) =>
                            handleCustomFieldChange(
                              key,
                              fieldType === "number" &&
                                event.target.value !== ""
                                ? Number(event.target.value)
                                : event.target.value,
                            )
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              {success}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pb-20 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => router.push("/mis-negocios")}
              disabled={submitting}
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={submitting || categories.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Guardando negocio...
                </>
              ) : (
                <>
                  <Store className="h-4 w-4" />
                  Crear negocio
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
