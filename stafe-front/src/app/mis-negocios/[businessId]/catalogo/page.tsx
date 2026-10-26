
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  ArrowLeft,
  ImagePlus,
  LoaderCircle,
  Package,
  Plus,
  Pencil,
  Search,
  X,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  RefreshCw,
  Upload,
  Trash2,
  Camera,
  Store,
  Tag,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type OfferingType =
  | "PRODUCT"
  | "MENU_ITEM"
  | "SERVICE"
  | "ROOM"
  | "EXPERIENCE";

type Business = {
  _id?: string;
  id?: string;
  name: string;
  category?: string | { name?: string };
};

type Offering = {
  _id?: string;
  id?: string;
  type: OfferingType;
  name: string;
  description?: string;
  price?: number | null;
  images?: string[];
  attributes?: Record<string, unknown>;
  active?: boolean;
};

type ProductDetails = {
  brand: string;
  model: string;
  stock: string;
  color: string;
  size: string;
  ingredients: string;
  duration: string;
  capacity: string;
  location: string;
};

type OfferingForm = {
  type: OfferingType;
  name: string;
  description: string;
  price: string;
  active: boolean;
  details: ProductDetails;
};

const TYPE_LABELS: Record<OfferingType, string> = {
  PRODUCT: "Producto",
  MENU_ITEM: "Plato o menú",
  SERVICE: "Servicio",
  ROOM: "Habitación",
  EXPERIENCE: "Experiencia",
};

const EMPTY_DETAILS: ProductDetails = {
  brand: "",
  model: "",
  stock: "",
  color: "",
  size: "",
  ingredients: "",
  duration: "",
  capacity: "",
  location: "",
};

const EMPTY_FORM: OfferingForm = {
  type: "PRODUCT",
  name: "",
  description: "",
  price: "",
  active: true,
  details: { ...EMPTY_DETAILS },
};

function unwrapObject(data: unknown): Record<string, unknown> | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }

  const value = data as Record<string, unknown>;

  for (const key of ["business", "data"]) {
    if (value[key] && typeof value[key] === "object") {
      const nested = unwrapObject(value[key]);
      if (nested) return nested;
    }
  }

  return value;
}

function normalizeBusiness(data: unknown): Business | null {
  const value = unwrapObject(data);

  if (!value || typeof value.name !== "string") return null;

  return value as unknown as Business;
}

function normalizeOfferings(data: unknown): Offering[] {
  let value = data;

  for (let i = 0; i < 4; i++) {
    if (Array.isArray(value)) return value as Offering[];

    if (!value || typeof value !== "object") return [];

    const record = value as Record<string, unknown>;

    if (Array.isArray(record.offerings)) {
      return record.offerings as Offering[];
    }

    if (Array.isArray(record.items)) {
      return record.items as Offering[];
    }

    if (Array.isArray(record.data)) {
      return record.data as Offering[];
    }

    value = record.data;
  }

  return [];
}

function getCategoryName(category: Business["category"]): string {
  if (typeof category === "string") return category;
  return category?.name || "";
}

function inferOfferingType(category: string): OfferingType {
  const value = category.toLowerCase();

  if (value.includes("restaurante") || value.includes("comida")) {
    return "MENU_ITEM";
  }

  if (
    value.includes("hotel") ||
    value.includes("hospedaje") ||
    value.includes("alojamiento")
  ) {
    return "ROOM";
  }

  if (
    value.includes("turismo") ||
    value.includes("experiencia") ||
    value.includes("viaje")
  ) {
    return "EXPERIENCE";
  }

  if (
    value.includes("servicio") ||
    value.includes("taller") ||
    value.includes("repuesto")
  ) {
    return "SERVICE";
  }

  return "PRODUCT";
}

function formatPrice(price?: number | null): string {
  if (price === null || price === undefined) {
    return "Consultar precio";
  }

  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(price);
}

function getId(item: Offering): string {
  return item._id || item.id || "";
}

function getImageUrl(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;

  const value = data as Record<string, unknown>;

  if (typeof value.url === "string") return value.url;

  if (value.image && typeof value.image === "object") {
    const result = getImageUrl(value.image);
    if (result) return result;
  }

  if (value.data && typeof value.data === "object") {
    const result = getImageUrl(value.data);
    if (result) return result;
  }

  return null;
}

function getDetailFields(type: OfferingType) {
  switch (type) {
    case "PRODUCT":
      return [
        { key: "brand", label: "Marca", placeholder: "Ej. Samsung" },
        { key: "model", label: "Modelo o referencia", placeholder: "Ej. Galaxy A55" },
        { key: "stock", label: "Unidades disponibles", placeholder: "Ej. 15", number: true },
        { key: "color", label: "Color", placeholder: "Ej. Negro" },
        { key: "size", label: "Talla o tamaño", placeholder: "Ej. M, 32, grande" },
      ];

    case "MENU_ITEM":
      return [
        { key: "ingredients", label: "Ingredientes o composición", placeholder: "Ej. Pollo, arroz y verduras" },
        { key: "duration", label: "Tiempo de preparación", placeholder: "Ej. 20 minutos" },
      ];

    case "SERVICE":
      return [
        { key: "duration", label: "Duración aproximada", placeholder: "Ej. 1 hora" },
        { key: "location", label: "Lugar de atención", placeholder: "Ej. En el establecimiento o a domicilio" },
      ];

    case "ROOM":
      return [
        { key: "capacity", label: "Capacidad de personas", placeholder: "Ej. 2", number: true },
        { key: "location", label: "Ubicación o tipo de habitación", placeholder: "Ej. Habitación con balcón" },
      ];

    case "EXPERIENCE":
      return [
        { key: "duration", label: "Duración de la experiencia", placeholder: "Ej. 3 horas" },
        { key: "capacity", label: "Capacidad de personas", placeholder: "Ej. 10", number: true },
        { key: "location", label: "Lugar", placeholder: "Ej. Centro histórico" },
      ];
  }
}

export default function BusinessCatalogPage() {
  const params = useParams<{ businessId: string }>();
  const businessId = params.businessId;

  const { isLoaded, isSignedIn, getToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [business, setBusiness] = useState<Business | null>(null);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Offering | null>(null);
  const [form, setForm] = useState<OfferingForm>(EMPTY_FORM);

  // URLs de imágenes ya guardadas y archivos nuevos elegidos por el usuario.
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const category = getCategoryName(business?.category);

  const suggestedType = useMemo(
    () => inferOfferingType(category),
    [category],
  );

  const loadData = useCallback(async () => {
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

      if (!token) throw new Error("No se pudo obtener tu sesión.");

      const encodedId = encodeURIComponent(businessId);

      const [businessResult, offeringsResult] = await Promise.all([
        apiFetch<unknown>(token, `/businesses/${encodedId}`),
        apiFetch<unknown>(token, `/businesses/${encodedId}/offerings`),
      ]);

      const normalizedBusiness = normalizeBusiness(businessResult);

      if (!normalizedBusiness) {
        throw new Error("No se encontró la información del negocio.");
      }

      setBusiness(normalizedBusiness);
      setOfferings(normalizeOfferings(offeringsResult));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cargar el catálogo.",
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, getToken, businessId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Crear vistas previas locales y liberar memoria al cambiarlas.
  useEffect(() => {
    const urls = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const filteredOfferings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return offerings.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        (item.description || "").toLowerCase().includes(query);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && item.active !== false) ||
        (filter === "INACTIVE" && item.active === false);

      return matchesSearch && matchesFilter;
    });
  }, [offerings, search, filter]);

  const activeCount = offerings.filter(
    (item) => item.active !== false,
  ).length;

  function resetImages() {
    setExistingImages([]);
    setSelectedFiles([]);
    setPreviewUrls([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function openCreate() {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      type: suggestedType,
      details: { ...EMPTY_DETAILS },
    });
    resetImages();
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function openEdit(item: Offering) {
    setEditing(item);
    setError("");
    setNotice("");

    const attributes = item.attributes || {};

    setForm({
      type: item.type,
      name: item.name || "",
      description: item.description || "",
      price:
        item.price === null || item.price === undefined
          ? ""
          : String(item.price),
      active: item.active !== false,
      details: {
        ...EMPTY_DETAILS,
        brand: String(attributes.brand ?? ""),
        model: String(attributes.model ?? ""),
        stock: attributes.stock == null ? "" : String(attributes.stock),
        color: String(attributes.color ?? ""),
        size: String(attributes.size ?? ""),
        ingredients: String(attributes.ingredients ?? ""),
        duration: String(attributes.duration ?? ""),
        capacity: attributes.capacity == null ? "" : String(attributes.capacity),
        location: String(attributes.location ?? ""),
      },
    });

    setExistingImages(item.images || []);
    setSelectedFiles([]);
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving || uploading) return;
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    resetImages();
  }

  function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(event.target.files || []);
    setError("");

    const validFiles: File[] = [];
    const maxSize = 8 * 1024 * 1024;
    const remaining = Math.max(
      0,
      8 - existingImages.length - selectedFiles.length,
    );

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setError("Selecciona únicamente archivos de imagen.");
        continue;
      }

      if (file.size > maxSize) {
        setError(`La imagen "${file.name}" supera el límite de 8 MB.`);
        continue;
      }

      if (validFiles.length < remaining) {
        validFiles.push(file);
      }
    }

    if (files.length > remaining) {
      setError("Puedes agregar hasta 8 imágenes por producto.");
    }

    setSelectedFiles((previous) => [...previous, ...validFiles]);
    event.target.value = "";
  }

  function removeExistingImage(index: number) {
    setExistingImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index),
    );
  }

  async function uploadSelectedImages(token: string): Promise<string[]> {
    const uploadedUrls: string[] = [];

    for (const file of selectedFiles) {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "businesses/offerings");

      const response = await apiFetch<unknown>(token, "/images/upload", {
        method: "POST",
        body,
      });

      const url = getImageUrl(response);

      if (!url) {
        throw new Error(
          `No se recibió la URL de la imagen "${file.name}".`,
        );
      }

      uploadedUrls.push(url);
    }

    return uploadedUrls;
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const name = form.name.trim();

    if (!name) {
      setError("Escribe el nombre del producto o servicio.");
      return;
    }

    const priceText = form.price.trim();
    const price = priceText === "" ? null : Number(priceText);

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      setError("El precio debe ser un número igual o mayor que cero.");
      return;
    }

    if (existingImages.length + selectedFiles.length > 8) {
      setError("Puedes guardar hasta 8 imágenes por producto.");
      return;
    }

    setSaving(true);

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
      }

      let uploadedUrls: string[] = [];

      if (selectedFiles.length > 0) {
        setUploading(true);
        uploadedUrls = await uploadSelectedImages(token);
        setUploading(false);
      }

      const details = form.details as unknown as Record<string, string>;
      const attributes: Record<string, unknown> = {
        ...(editing?.attributes || {}),
      };

      for (const [key, value] of Object.entries(details)) {
        if (value.trim() === "") {
          delete attributes[key];
        } else if (["stock", "capacity"].includes(key)) {
          const numericValue = Number(value);

          if (!Number.isFinite(numericValue) || numericValue < 0) {
            throw new Error(`${key === "stock" ? "Las unidades disponibles" : "La capacidad"} debe ser un número igual o mayor que cero.`);
          }

          attributes[key] = numericValue;
        } else {
          attributes[key] = value.trim();
        }
      }

      const payload = {
        type: form.type,
        name,
        description: form.description.trim(),
        price,
        images: [...existingImages, ...uploadedUrls],
        attributes,
        active: form.active,
      };

      const encodedId = encodeURIComponent(businessId);
      const offeringId = editing ? getId(editing) : "";

      if (editing && !offeringId) {
        throw new Error("No se encontró el identificador de la oferta.");
      }

      const path = editing
        ? `/businesses/${encodedId}/offerings/${encodeURIComponent(offeringId)}`
        : `/businesses/${encodedId}/offerings`;

      await apiFetch<unknown>(token, path, {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setModalOpen(false);
      setEditing(null);
      resetImages();
      setForm(EMPTY_FORM);
      setNotice(
        editing
          ? "Producto actualizado correctamente."
          : "Producto agregado correctamente.",
      );

      await loadData();
    } catch (err) {
      setUploading(false);
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible guardar el producto.",
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  async function toggleActive(item: Offering) {
    const id = getId(item);

    if (!id) {
      setError("La oferta no tiene un identificador válido.");
      return;
    }

    setError("");
    setNotice("");

    try {
      const token = await getToken();

      if (!token) throw new Error("No se pudo validar tu sesión.");

      await apiFetch<unknown>(
        token,
        `/businesses/${encodeURIComponent(businessId)}/offerings/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ active: item.active === false }),
        },
      );

      setNotice(
        item.active === false
          ? "Producto activado correctamente."
          : "Producto desactivado correctamente.",
      );

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible cambiar el estado.",
      );
    }
  }

  if (!isLoaded || loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-500">
        <LoaderCircle className="animate-spin" size={24} />
        Cargando tu catálogo...
      </main>
    );
  }

  if (error && !business) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link
          href="/mis-negocios"
          className="inline-flex items-center gap-2 text-sm text-gray-600"
        >
          <ArrowLeft size={17} />
          Volver a mis negocios
        </Link>

        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
          <AlertCircle className="mb-3 text-red-600" size={25} />
          <h1 className="font-bold text-red-800">
            No pudimos cargar el catálogo
          </h1>
          <p className="mt-2 break-words text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700"
          >
            <RefreshCw size={16} />
            Intentar nuevamente
          </button>
        </div>
      </main>
    );
  }

  const detailFields = getDetailFields(form.type);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-6 pb-24 sm:px-6 sm:py-10">
      <Link
        href={`/mis-negocios/${encodeURIComponent(businessId)}/admin`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Volver al panel del negocio
      </Link>

      <header className="flex flex-col justify-between gap-5 rounded-3xl border border-gray-100 bg-gradient-to-br from-white to-blue-50/70 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
            <Store size={17} />
            Catálogo comercial
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            {business?.name || "Mi negocio"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Organiza tus productos, publica fotografías y mantén tu catálogo al día.
          </p>
          {category && (
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-600 ring-1 ring-gray-200">
              <Tag size={13} />
              {category}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Agregar producto
        </button>
      </header>

      {error && (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && !error && (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            label: "Productos en catálogo",
            value: offerings.length,
            color: "text-gray-900",
          },
          {
            label: "Disponibles",
            value: activeCount,
            color: "text-green-700",
          },
          {
            label: "No disponibles",
            value: offerings.length - activeCount,
            color: "text-gray-500",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-200 bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`mt-2 text-3xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-7">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre o descripción..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as typeof filter)
            }
            className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">Todos los productos</option>
            <option value="ACTIVE">Solo disponibles</option>
            <option value="INACTIVE">No disponibles</option>
          </select>
        </div>

        {filteredOfferings.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Package size={30} />
            </div>
            <h2 className="mt-4 text-lg font-bold text-gray-900">
              {offerings.length === 0
                ? "Empieza a crear tu catálogo"
                : "No encontramos resultados"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              {offerings.length === 0
                ? "Agrega tu primer producto, plato o servicio. Podrás subir fotografías desde tu computador."
                : "Prueba con otro término de búsqueda o cambia el filtro."}
            </p>
            {offerings.length === 0 && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Crear primer producto
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredOfferings.map((item) => {
              const id = getId(item);
              const image = item.images?.[0];

              return (
                <article
                  key={id || item.name}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">
                        <ImagePlus size={34} />
                        <span className="text-xs">Sin fotografía</span>
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        item.active === false
                          ? "bg-gray-900/80 text-white"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {item.active === false ? "No disponible" : "Disponible"}
                    </span>

                    {item.images && item.images.length > 1 && (
                      <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                        <Camera size={12} className="mr-1 inline" />
                        {item.images.length} fotos
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                      {TYPE_LABELS[item.type] || "Oferta"}
                    </p>

                    <div className="mt-1 flex items-start justify-between gap-3">
                      <h2 className="break-words font-semibold text-gray-900">
                        {item.name}
                      </h2>
                      <p className="shrink-0 text-sm font-bold text-gray-900">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                      {item.description || "Agrega una descripción para tus clientes."}
                    </p>

                    <div className="mt-4 flex gap-2 border-t border-gray-100 pt-4">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                      >
                        <Pencil size={15} />
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleActive(item)}
                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                          item.active === false
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                        title={
                          item.active === false
                            ? "Hacer disponible"
                            : "Marcar como no disponible"
                        }
                        aria-label={
                          item.active === false
                            ? "Hacer disponible"
                            : "Marcar como no disponible"
                        }
                      >
                        {item.active === false ? (
                          <Eye size={16} />
                        ) : (
                          <EyeOff size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/60 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section className="max-h-[95dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-100 bg-white/95 px-5 py-5 backdrop-blur sm:px-8">
              <div>
                <p className="text-sm font-semibold text-blue-600">
                  {editing ? "EDITAR CATÁLOGO" : "NUEVO EN TU CATÁLOGO"}
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                  {editing ? "Editar producto" : "Agregar un producto"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Completa la información y agrega tus mejores fotografías.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving || uploading}
                className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
                aria-label="Cerrar formulario"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-7 px-5 py-6 sm:px-8">
              {/* Fotografías */}
              <section>
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-900">
                    Fotografías del producto
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Elige hasta 8 imágenes desde tu computador. La primera será la portada.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelection}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={existingImages.length + selectedFiles.length >= 8}
                  className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-4 py-7 text-center transition hover:border-blue-400 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                    <Upload size={23} />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-gray-900">
                    Seleccionar fotografías
                  </span>
                  <span className="mt-1 text-xs text-gray-500">
                    JPG, PNG, WEBP · Máximo 8 MB por imagen
                  </span>
                </button>

                {(existingImages.length > 0 || previewUrls.length > 0) && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {existingImages.map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Fotografía ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {index === 0 && selectedFiles.length === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-1 text-[10px] font-semibold text-white">
                            Portada
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeExistingImage(index)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-600 shadow transition hover:bg-red-50"
                          aria-label="Quitar fotografía"
                          title="Quitar fotografía"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}

                    {previewUrls.map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        className="relative aspect-square overflow-hidden rounded-xl border border-blue-200 bg-gray-100"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Nueva fotografía ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {existingImages.length === 0 && index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-blue-600 px-2 py-1 text-[10px] font-semibold text-white">
                            Portada
                          </span>
                        )}
                        <span className="absolute left-2 top-2 rounded-md bg-blue-600 px-2 py-1 text-[10px] font-semibold text-white">
                          Nueva
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSelectedFile(index)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-600 shadow transition hover:bg-red-50"
                          aria-label="Quitar imagen seleccionada"
                          title="Quitar imagen"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-xs text-gray-500">
                  {existingImages.length + selectedFiles.length} de 8 imágenes seleccionadas.
                  Las nuevas fotografías se subirán al guardar.
                </p>
              </section>

              {/* Información básica */}
              <section>
                <h3 className="mb-4 font-semibold text-gray-900">
                  Información básica
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      ¿Qué vas a ofrecer? *
                    </label>
                    <select
                      value={form.type}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          type: event.target.value as OfferingType,
                        })
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      {Object.entries(TYPE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Nombre *
                    </label>
                    <input
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={(event) =>
                        setForm({ ...form, name: event.target.value })
                      }
                      placeholder={
                        form.type === "MENU_ITEM"
                          ? "Ej. Bandeja paisa"
                          : form.type === "SERVICE"
                            ? "Ej. Mantenimiento de celulares"
                            : form.type === "ROOM"
                              ? "Ej. Habitación doble"
                              : form.type === "EXPERIENCE"
                                ? "Ej. Recorrido por el centro histórico"
                                : "Ej. Camiseta deportiva"
                      }
                      className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Descripción
                    </label>
                    <textarea
                      rows={4}
                      maxLength={2000}
                      value={form.description}
                      onChange={(event) =>
                        setForm({ ...form, description: event.target.value })
                      }
                      placeholder="Describe sus características, beneficios o lo que incluye..."
                      className="w-full resize-y rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="mt-1 text-right text-xs text-gray-400">
                      {form.description.length}/2000
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Precio (COP)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        $
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={form.price}
                        onChange={(event) =>
                          setForm({ ...form, price: event.target.value })
                        }
                        placeholder="85000"
                        className="w-full rounded-xl border border-gray-200 py-3 pl-8 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Déjalo vacío si tus clientes deben consultar el precio.
                    </p>
                  </div>
                </div>
              </section>

              {/* Detalles según el tipo */}
              {detailFields.length > 0 && (
                <section>
                  <h3 className="mb-1 font-semibold text-gray-900">
                    Detalles adicionales
                  </h3>
                  <p className="mb-4 text-sm text-gray-500">
                    Completa los datos que ayudan a tus clientes a conocer mejor tu oferta.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {detailFields.map((field) => {
                      const key = field.key as keyof ProductDetails;

                      return (
                        <div key={field.key}>
                          <label className="mb-2 block text-sm font-medium text-gray-700">
                            {field.label}
                          </label>
                          <input
                            type={field.number ? "number" : "text"}
                            min={field.number ? "0" : undefined}
                            value={form.details[key]}
                            onChange={(event) =>
                              setForm({
                                ...form,
                                details: {
                                  ...form.details,
                                  [key]: event.target.value,
                                },
                              })
                            }
                            placeholder={field.placeholder}
                            className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Disponibilidad */}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-200 p-4 transition hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm({ ...form, active: event.target.checked })
                  }
                  className="mt-1 h-4 w-4 accent-blue-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-gray-900">
                    Mostrar como disponible
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    Desmarca esta opción si no puedes ofrecerlo temporalmente.
                  </span>
                </span>
              </label>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:-mx-8 sm:flex-row sm:justify-end sm:px-8">
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={closeModal}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {(saving || uploading) && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {uploading
                    ? "Subiendo fotografías..."
                    : saving
                      ? "Guardando..."
                      : editing
                        ? "Guardar cambios"
                        : "Publicar en el catálogo"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
