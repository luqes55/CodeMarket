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

type BusinessModule =
  | "CATALOG"
  | "MENU"
  | "SERVICES"
  | "ROOMS"
  | "EXPERIENCES"
  | "PROMOTIONS";

type CategoryField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "boolean" | "select" | "date";
  options?: string[];
  required?: boolean;
};

type BusinessCategory = {
  _id?: string;
  id?: string;
  name: string;
  modules?: BusinessModule[];
  itemLabel?: string;
  itemFields?: CategoryField[];
  businessFields?: CategoryField[];
};

type Business = {
  _id?: string;
  id?: string;
  name: string;
  category?: string | BusinessCategory;
};

type Offering = {
  _id?: string;
  id?: string;
  type: OfferingType;
  name: string;
  description?: string;
  price?: number | null;
  image?: string;
  images?: string[];
  attributes?: Record<string, unknown>;
  customFields?: Record<string, unknown>;
  active?: boolean;
};

type OfferingForm = {
  type: OfferingType;
  name: string;
  description: string;
  price: string;
  active: boolean;
  details: Record<string, string | boolean>;
};

type FieldErrors = Record<string, string>;

const TYPE_LABELS: Record<OfferingType, string> = {
  PRODUCT: "Producto",
  MENU_ITEM: "Plato o producto del menú",
  SERVICE: "Servicio",
  ROOM: "Habitación",
  EXPERIENCE: "Experiencia",
};

const MODULE_TO_TYPE: Partial<Record<BusinessModule, OfferingType>> = {
  CATALOG: "PRODUCT",
  MENU: "MENU_ITEM",
  SERVICES: "SERVICE",
  ROOMS: "ROOM",
  EXPERIENCES: "EXPERIENCE",
};

const PRODUCT_TYPES: OfferingType[] = ["PRODUCT", "MENU_ITEM"];

/**
 * Productos y platos se guardan en la colección "products".
 * Servicios, habitaciones y experiencias se guardan en "offerings".
 */
function isProductType(type: OfferingType): boolean {
  return PRODUCT_TYPES.includes(type);
}

const EMPTY_FORM: OfferingForm = {
  type: "PRODUCT",
  name: "",
  description: "",
  price: "",
  active: true,
  details: {},
};

/**
 * Convierte errores internos en mensajes seguros para el usuario.
 * Nunca muestra directamente respuestas técnicas del backend.
 */
function getUserFriendlyError(
  error: unknown,
  action: "load" | "save" | "toggle" | "upload" = "save",
): string {
  const message =
    error instanceof Error ? error.message.toLowerCase() : "";

  if (
    message.includes("session") ||
    message.includes("unauthorized") ||
    message.includes("forbidden") ||
    message.includes("401") ||
    message.includes("403")
  ) {
    return "Tu sesión puede haber expirado. Inicia sesión nuevamente e inténtalo.";
  }

  if (
    message.includes("network") ||
    message.includes("fetch") ||
    message.includes("timeout") ||
    message.includes("conexión") ||
    message.includes("econnrefused")
  ) {
    return "No pudimos conectar con el servicio. Comprueba tu conexión e inténtalo nuevamente.";
  }

  if (
    message.includes("imagen") ||
    message.includes("image") ||
    message.includes("upload") ||
    message.includes("archivo")
  ) {
    return "No pudimos procesar las fotografías. Verifica los archivos e inténtalo nuevamente.";
  }

  if (
    message.includes("required") ||
    message.includes("obligatorio") ||
    message.includes("validation") ||
    message.includes("validación") ||
    message.includes("must be") ||
    message.includes("should not be empty")
  ) {
    return "Revisa el nombre y el precio e inténtalo nuevamente.";
  }

  switch (action) {
    case "load":
      return "No pudimos cargar la información. Inténtalo nuevamente.";
    case "toggle":
      return "No pudimos actualizar la disponibilidad. Inténtalo nuevamente.";
    case "upload":
      return "No pudimos subir las fotografías. Verifica los archivos e inténtalo nuevamente.";
    default:
      return "No pudimos guardar los cambios. Verifica la información e inténtalo nuevamente.";
  }
}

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

function normalizeCategoryList(data: unknown): BusinessCategory[] {
  let value = data;

  for (let i = 0; i < 4; i++) {
    if (Array.isArray(value)) {
      return value.filter(
        (item): item is BusinessCategory =>
          !!item &&
          typeof item === "object" &&
          typeof (item as BusinessCategory).name === "string",
      );
    }

    if (!value || typeof value !== "object") return [];

    const record = value as Record<string, unknown>;

    if (Array.isArray(record.categories)) {
      value = record.categories;
      continue;
    }

    if (Array.isArray(record.items)) {
      value = record.items;
      continue;
    }

    value = record.data;
  }

  return [];
}

function unwrapArray(data: unknown, keys: string[]): unknown[] {
  let value = data;

  for (let i = 0; i < 6; i++) {
    if (Array.isArray(value)) {
      return value;
    }

    if (!value || typeof value !== "object") {
      return [];
    }

    const record = value as Record<string, unknown>;

    const key = [...keys, "results", "docs", "result"].find(
      (candidate) => Array.isArray(record[candidate]),
    );

    if (key) {
      return record[key] as unknown[];
    }

    if (record.data && typeof record.data === "object") {
      value = record.data;
      continue;
    }

    return [];
  }

  return [];
}

function normalizeOfferings(data: unknown): Offering[] {
  return unwrapArray(data, ["offerings", "items"]).map((item) => {
    const value = item as Record<string, unknown>;

    return {
      ...value,
      _id: String(value._id ?? value.id ?? ""),
      type: value.type as OfferingType,
      name: String(value.name ?? ""),
      description: String(value.description ?? ""),
      price:
        typeof value.price === "number"
          ? value.price
          : value.price === null
            ? null
            : undefined,
      images: Array.isArray(value.images)
        ? value.images.filter(
            (image): image is string => typeof image === "string",
          )
        : [],
      attributes:
        value.attributes && typeof value.attributes === "object"
          ? (value.attributes as Record<string, unknown>)
          : {},
      active: value.active !== false,
    } as Offering;
  });
}

function normalizeProducts(data: unknown): Offering[] {
  return unwrapArray(data, ["products", "items"]).map((item) => {
    const product = item as Record<string, unknown>;

    const images = Array.isArray(product.images)
      ? product.images.filter(
          (image): image is string => typeof image === "string",
        )
      : [];

    const legacyImage =
      typeof product.image === "string" ? product.image : "";

    if (images.length === 0 && legacyImage) {
      images.push(legacyImage);
    }

    const customFields =
      product.customFields && typeof product.customFields === "object"
        ? (product.customFields as Record<string, unknown>)
        : {};

    const type: OfferingType =
      product.type === "MENU_ITEM" ? "MENU_ITEM" : "PRODUCT";

    return {
      _id: String(product._id ?? product.id ?? ""),
      id: String(product._id ?? product.id ?? ""),
      type,
      name: String(product.name ?? ""),
      description: String(product.description ?? ""),
      price:
        typeof product.price === "number"
          ? product.price
          : product.price === null
            ? null
            : undefined,
      image: legacyImage || images[0],
      images,
      attributes: customFields,
      customFields,
      active: product.active !== false,
    };
  });
}

function getCategoryId(category: string | BusinessCategory | undefined) {
  if (typeof category === "string") return category;

  return category?._id || category?.id || "";
}

function resolveCategory(
  businessCategory: Business["category"],
  categories: BusinessCategory[],
): BusinessCategory | null {
  if (
    businessCategory &&
    typeof businessCategory === "object" &&
    Array.isArray(businessCategory.modules)
  ) {
    return businessCategory;
  }

  const identifier = getCategoryId(businessCategory).trim();

  if (!identifier) return null;

  return (
    categories.find(
      (item) =>
        item._id === identifier ||
        item.id === identifier ||
        item.name.toLowerCase() === identifier.toLowerCase(),
    ) ??
    (typeof businessCategory === "object" ? businessCategory : null)
  );
}

function normalizeModules(
  category: BusinessCategory | null,
): BusinessModule[] {
  if (!category || !Array.isArray(category.modules)) return [];

  const allowed: BusinessModule[] = [
    "CATALOG",
    "MENU",
    "SERVICES",
    "ROOMS",
    "EXPERIENCES",
    "PROMOTIONS",
  ];

  return category.modules.filter(
    (module): module is BusinessModule =>
      allowed.includes(module as BusinessModule),
  );
}

function getAvailableTypes(
  category: BusinessCategory | null,
): OfferingType[] {
  const modules = normalizeModules(category);

  const order: BusinessModule[] = [
    "CATALOG",
    "MENU",
    "SERVICES",
    "ROOMS",
    "EXPERIENCES",
  ];

  return order
    .filter((module) => modules.includes(module))
    .map((module) => MODULE_TO_TYPE[module])
    .filter((type): type is OfferingType => !!type);
}

function getCategoryName(category: Business["category"]): string {
  if (typeof category === "string") return category;
  return category?.name || "";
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

function getFieldValue(
  field: CategoryField,
  attributes: Record<string, unknown>,
): string | boolean {
  const value = attributes[field.key];

  if (field.type === "boolean") {
    return value === true || value === "true";
  }

  if (value === null || value === undefined) return "";

  return String(value);
}

export default function BusinessCatalogPage() {
  const params = useParams<{ businessId: string }>();
  const businessId = params.businessId;

  const { isLoaded, isSignedIn, getToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [business, setBusiness] = useState<Business | null>(null);
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Offering | null>(null);
  const [form, setForm] = useState<OfferingForm>(EMPTY_FORM);

  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const categoryData = useMemo(
    () => resolveCategory(business?.category, categories),
    [business?.category, categories],
  );

  const categoryName =
    categoryData?.name || getCategoryName(business?.category);

  const availableTypes = useMemo(
    () => getAvailableTypes(categoryData),
    [categoryData],
  );

  const itemFields = useMemo(
    () =>
      (categoryData?.itemFields ?? []).filter(
        (field) =>
          !!field.key &&
          field.key !== "price" &&
          ["text", "textarea", "number", "boolean", "select", "date"].includes(
            field.type,
          ),
      ),
    [categoryData],
  );

  const selectedTypeOptions = useMemo(() => {
    const options = [...availableTypes];

    if (editing && !options.includes(editing.type)) {
      options.unshift(editing.type);
    }

    return options;
  }, [availableTypes, editing]);

  const typeLabel = TYPE_LABELS[form.type];

  const clearFieldError = useCallback((key: string) => {
    setFieldErrors((previous) => {
      if (!previous[key]) return previous;

      const next = { ...previous };
      delete next[key];
      return next;
    });

    setError("");
  }, []);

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

      if (!token) {
        throw new Error("session");
      }

      const encodedId = encodeURIComponent(businessId);

      // allSettled: si una fuente falla, las demás se siguen mostrando.
      const [
        businessResult,
        manageProductsResult,
        publicProductsResult,
        offeringsResult,
        categoriesResult,
      ] = await Promise.allSettled([
        apiFetch<unknown>(token, `/businesses/${encodedId}`),
        // Productos del negocio (vista de administración).
        apiFetch<unknown>(
          token,
          `/products/business/${encodedId}/manage`,
        ),
        // Respaldo: listado de productos del negocio.
        apiFetch<unknown>(token, `/products/business/${encodedId}`),
        apiFetch<unknown>(
          token,
          `/businesses/${encodedId}/offerings`,
        ),
        apiFetch<unknown>(token, "/categories"),
      ]);

      if (businessResult.status === "rejected") {
        throw businessResult.reason;
      }

      const normalizedBusiness = normalizeBusiness(businessResult.value);

      if (!normalizedBusiness) {
        throw new Error("load");
      }

      // Si todas las fuentes del catálogo fallan, es un error de carga real.
      if (
        manageProductsResult.status === "rejected" &&
        publicProductsResult.status === "rejected" &&
        offeringsResult.status === "rejected"
      ) {
        throw manageProductsResult.reason;
      }

      const normalizedCategories =
        categoriesResult.status === "fulfilled"
          ? normalizeCategoryList(categoriesResult.value)
          : [];

      const manageProducts =
        manageProductsResult.status === "fulfilled"
          ? normalizeProducts(manageProductsResult.value)
          : [];

      const publicProducts =
        publicProductsResult.status === "fulfilled"
          ? normalizeProducts(publicProductsResult.value)
          : [];

      const businessOfferings =
        offeringsResult.status === "fulfilled"
          ? normalizeOfferings(offeringsResult.value)
          : [];

      // Se unen productos, platos y offerings sin duplicar registros.
      // Si un producto aparece en varias fuentes, gana la versión de administración.
      const merged = new Map<string, Offering>();

      for (const item of [
        ...manageProducts,
        ...publicProducts,
        ...businessOfferings,
      ]) {
        const key = `${item.type}-${getId(item) || item.name}`;

        if (!merged.has(key)) {
          merged.set(key, item);
        }
      }

      setBusiness(normalizedBusiness);
      setCategories(normalizedCategories);
      setOfferings(Array.from(merged.values()));
    } catch (err) {
      console.error("Error interno al cargar el catálogo:", err);
      setError(getUserFriendlyError(err, "load"));
    } finally {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn, getToken, businessId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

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

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function openCreate() {
    if (availableTypes.length === 0) {
      setError(
        "Por ahora no es posible crear registros en esta categoría. Inténtalo más tarde o contacta con soporte.",
      );
      return;
    }

    setEditing(null);
    setFieldErrors({});

    setForm({
      ...EMPTY_FORM,
      type: availableTypes[0],
      details: Object.fromEntries(
        itemFields.map((field) => [
          field.key,
          field.type === "boolean" ? false : "",
        ]),
      ),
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
    setFieldErrors({});

    const attributes = item.attributes || item.customFields || {};
    const details: Record<string, string | boolean> = {};

    for (const field of itemFields) {
      details[field.key] = getFieldValue(field, attributes);
    }

    setForm({
      type: item.type,
      name: item.name || "",
      description: item.description || "",
      price:
        item.price === null || item.price === undefined
          ? ""
          : String(item.price),
      active: item.active !== false,
      details,
    });

    setExistingImages(item.images || (item.image ? [item.image] : []));
    setSelectedFiles([]);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving || uploading) return;

    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    resetImages();
    setError("");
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

    let invalidType = false;
    let oversized = false;

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        invalidType = true;
        continue;
      }

      if (file.size > maxSize) {
        oversized = true;
        continue;
      }

      if (validFiles.length < remaining) {
        validFiles.push(file);
      }
    }

    if (invalidType) {
      setError("Selecciona únicamente archivos de imagen.");
    } else if (oversized) {
      setError("Una o más imágenes superan el tamaño permitido de 8 MB.");
    } else if (files.length > remaining) {
      setError("Puedes agregar hasta 8 imágenes por registro.");
    }

    setSelectedFiles((previous) => [...previous, ...validFiles]);
    event.target.value = "";
  }

  function removeExistingImage(index: number) {
    setExistingImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
    setError("");
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index),
    );
    setError("");
  }

  /**
   * Devuelve errores asociados a los campos concretos del formulario.
   * Solo el nombre y el precio son obligatorios; el resto se valida
   * únicamente en su formato cuando el usuario lo completa.
   */
  function validateForm(): FieldErrors {
    const errors: FieldErrors = {};

    // --- Obligatorios: nombre y precio ---
    const name = form.name.trim();

    if (!name) {
      errors.name =
        "Te faltó el nombre. Escribe cómo quieres que se llame este registro.";
    } else if (name.length > 120) {
      errors.name = "El nombre es muy largo. Máximo 120 caracteres.";
    }

    const priceText = form.price.trim();

    if (!priceText) {
      errors.price =
        "Te faltó el precio. Ingresa el valor en pesos, por ejemplo 85000.";
    } else {
      const price = Number(priceText);

      if (!Number.isFinite(price)) {
        errors.price =
          "El precio no es válido. Usa solo números, sin puntos, comas ni símbolos.";
      } else if (price < 0) {
        errors.price = "El precio no puede ser negativo.";
      }
    }

    // --- Opcionales: solo se valida el formato si el usuario los llenó ---
    if (form.description.length > 2000) {
      errors.description =
        "La descripción es muy larga. Máximo 2000 caracteres.";
    }

    if (!editing && !availableTypes.includes(form.type)) {
      errors.type = "Selecciona un tipo válido para tu negocio.";
    }

    if (
      editing &&
      isProductType(editing.type) !== isProductType(form.type)
    ) {
      errors.type =
        "No puedes cambiar el tipo de registro al editar. Crea uno nuevo.";
    }

    for (const field of itemFields) {
      const value = String(form.details[field.key] ?? "").trim();

      if (!value || field.type === "boolean") continue;

      if (field.type === "number") {
        const numericValue = Number(value);

        if (!Number.isFinite(numericValue) || numericValue < 0) {
          errors[field.key] =
            `«${field.label}» debe ser un número igual o mayor que cero.`;
        }
      }

      if (
        field.type === "select" &&
        !(field.options ?? []).includes(value)
      ) {
        errors[field.key] =
          `Selecciona una opción válida en «${field.label}».`;
      }
    }

    if (existingImages.length + selectedFiles.length > 8) {
      errors.images = "Máximo 8 fotografías por registro.";
    }

    return errors;
  }

  async function uploadSelectedImages(token: string): Promise<string[]> {
    const uploadedUrls: string[] = [];

    for (const file of selectedFiles) {
      const body = new FormData();
      body.append("file", file);

      body.append(
        "folder",
        isProductType(form.type)
          ? "businesses/products"
          : "businesses/offerings",
      );

      const response = await apiFetch<unknown>(
        token,
        "/images/upload",
        {
          method: "POST",
          body,
        },
      );

      const url = getImageUrl(response);

      if (!url) {
        throw new Error("upload");
      }

      uploadedUrls.push(url);
    }

    return uploadedUrls;
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setFieldErrors({});

    // Validar todo antes de subir imágenes o realizar solicitudes.
    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);

      const missing: string[] = [];
      if (validationErrors.name) missing.push("el nombre");
      if (validationErrors.price) missing.push("el precio");

      setError(
        missing.length > 0
          ? `Te faltó ${missing.join(" y ")}. Complétalo para guardar.`
          : "Revisa los campos marcados en rojo para poder guardar.",
      );

      const firstInvalidField = Object.keys(validationErrors)[0];

      window.setTimeout(() => {
        const element = document.getElementById(
          `field-${firstInvalidField}`,
        );

        element?.focus();
        element?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 0);

      return;
    }

    const name = form.name.trim();
    const price = Number(form.price.trim());

    const attributes: Record<string, unknown> = {};

    for (const field of itemFields) {
      const rawValue = form.details[field.key];
      const value = String(rawValue ?? "").trim();

      if (field.type === "boolean") {
        attributes[field.key] = rawValue === true;
        continue;
      }

      if (!value) continue;

      if (field.type === "number") {
        attributes[field.key] = Number(value);
      } else {
        attributes[field.key] = value;
      }
    }

    setSaving(true);

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("session");
      }

      let uploadedUrls: string[] = [];

      if (selectedFiles.length > 0) {
        setUploading(true);

        try {
          uploadedUrls = await uploadSelectedImages(token);
        } catch (err) {
          console.error("Error interno al subir fotografías:", err);
          setError(getUserFriendlyError(err, "upload"));
          return;
        } finally {
          setUploading(false);
        }
      }

      const images = [...existingImages, ...uploadedUrls];
      const encodedId = encodeURIComponent(businessId);
      const itemId = editing ? getId(editing) : "";

      if (editing && !itemId) {
        throw new Error("invalid-id");
      }

      if (isProductType(form.type)) {
        // Productos y platos se guardan en la colección products.
        const payload = {
          name,
          description: form.description.trim(),
          price,
          image: images[0] || "",
          images,
          active: form.active,
          business: businessId,
          type: form.type,
          customFields: attributes,
        };

        if (editing) {
          await apiFetch<unknown>(
            token,
            `/products/${encodeURIComponent(itemId)}`,
            {
              method: "PUT",
              body: JSON.stringify(payload),
            },
          );
        } else {
          await apiFetch<unknown>(token, "/products", {
            method: "POST",
            body: JSON.stringify(payload),
          });
        }
      } else {
        // Servicios, habitaciones y experiencias permanecen en offerings.
        const payload = {
          type: form.type,
          name,
          description: form.description.trim(),
          price,
          images,
          attributes,
          active: form.active,
        };

        const path = editing
          ? `/businesses/${encodedId}/offerings/${encodeURIComponent(itemId)}`
          : `/businesses/${encodedId}/offerings`;

        await apiFetch<unknown>(token, path, {
          method: editing ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        });
      }

      const wasEditing = !!editing;
      const wasProduct = isProductType(form.type);

      setModalOpen(false);
      setEditing(null);
      resetImages();
      setFieldErrors({});
      setForm(EMPTY_FORM);

      setNotice(
        wasEditing
          ? wasProduct
            ? "Producto actualizado correctamente."
            : "Registro actualizado correctamente."
          : wasProduct
            ? "Producto creado correctamente."
            : "Registro creado correctamente.",
      );

      await loadData();
    } catch (err) {
      console.error("Error interno al guardar el registro:", err);

      const safeMessage = getUserFriendlyError(err, "save");
      setError(safeMessage);

      // Algunos errores de validación pueden llegar desde el backend.
      // Solo se traducen a mensajes conocidos; nunca se muestra el error original.
      const rawMessage =
        err instanceof Error ? err.message.toLowerCase() : "";

      if (rawMessage.includes("price") || rawMessage.includes("precio")) {
        setFieldErrors({
          price:
            "El precio no es válido. Ingresa solo números, por ejemplo 85000.",
        });
        setError("Revisa el precio e inténtalo de nuevo.");
      } else if (
        rawMessage.includes("name") ||
        rawMessage.includes("nombre")
      ) {
        setFieldErrors({
          name: "Revisa el nombre e inténtalo de nuevo.",
        });
        setError("Revisa el nombre e inténtalo de nuevo.");
      }
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  async function toggleActive(item: Offering) {
    const id = getId(item);

    if (!id) {
      setError("No pudimos identificar el registro. Inténtalo nuevamente.");
      return;
    }

    const nextActive = item.active === false;

    setError("");
    setNotice("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("session");
      }

      if (isProductType(item.type)) {
        await apiFetch<unknown>(
          token,
          `/products/${encodeURIComponent(id)}`,
          {
            method: "PUT",
            body: JSON.stringify({ active: nextActive }),
          },
        );
      } else {
        await apiFetch<unknown>(
          token,
          `/businesses/${encodeURIComponent(businessId)}/offerings/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            body: JSON.stringify({ active: nextActive }),
          },
        );
      }

      setOfferings((current) =>
        current.map((record) =>
          getId(record) === id && record.type === item.type
            ? { ...record, active: nextActive }
            : record,
        ),
      );

      setNotice(
        nextActive
          ? "Registro activado correctamente."
          : "Registro desactivado correctamente.",
      );
    } catch (err) {
      console.error("Error interno al actualizar la disponibilidad:", err);
      setError(getUserFriendlyError(err, "toggle"));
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

          <p
            role="alert"
            aria-live="polite"
            className="mt-2 text-sm leading-6 text-red-700"
          >
            {error}
          </p>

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

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 pb-24 sm:px-6 sm:py-10">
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
            Gestión comercial
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            {business?.name || "Mi negocio"}
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Administra tus productos, platos, servicios y experiencias.
            Las promociones se gestionan por separado.
          </p>

          {categoryName && (
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-600 ring-1 ring-gray-200">
              <Tag size={13} />
              {categoryName}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={openCreate}
          disabled={availableTypes.length === 0}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Agregar al catálogo
        </button>
      </header>

      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <p className="font-semibold">No pudimos completar la acción</p>
            <p className="mt-1 leading-5">{error}</p>
          </div>
        </div>
      )}

      {notice && !error && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {availableTypes.length === 0 && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Por ahora no hay opciones de catálogo habilitadas para esta categoría.
          Si necesitas habilitarlas, contacta con soporte.
        </div>
      )}

      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            label: "Registros del catálogo",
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
            <option value="ALL">Todos los registros</option>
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
                ? "Empieza a completar tu catálogo"
                : "No encontramos resultados"}
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              {offerings.length === 0
                ? "Agrega tu primer producto, plato, servicio, habitación o experiencia."
                : "Prueba con otro término de búsqueda o cambia el filtro."}
            </p>

            {offerings.length === 0 && availableTypes.length > 0 && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Crear primer registro
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredOfferings.map((item) => {
              const id = getId(item);
              const image = item.images?.[0] || item.image;

              return (
                <article
                  key={`${item.type}-${id || item.name}`}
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
                      {item.active === false
                        ? "No disponible"
                        : "Disponible"}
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
                      {TYPE_LABELS[item.type] || "Registro"}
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
                      {item.description ||
                        "Agrega una descripción para tus clientes."}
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/60 p-0 pb-8 backdrop-blur-sm sm:items-center sm:p-4 sm:pb-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section className="max-h-[80dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-100 bg-white/95 px-5 py-5 backdrop-blur sm:px-8">
              <div>
                <p className="text-sm font-semibold text-blue-600">
                  {editing ? "EDITAR REGISTRO" : "NUEVO REGISTRO"}
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                  {editing ? "Editar registro" : "Agregar al catálogo"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Solo el nombre y el precio son obligatorios (*).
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

            <form
              noValidate
              onSubmit={handleSave}
              className="space-y-7 px-5 py-6 sm:px-8"
            >
              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                >
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <div>
                    <p className="font-semibold">
                      No pudimos completar la acción
                    </p>
                    <p className="mt-1 leading-5">{error}</p>
                  </div>
                </div>
              )}

              <section>
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-900">
                    Fotografías{" "}
                    <span className="text-xs font-normal text-gray-400">
                      (opcional)
                    </span>
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Puedes elegir hasta 8 imágenes. La primera será la portada.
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
                  disabled={
                    existingImages.length + selectedFiles.length >= 8
                  }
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

                {fieldErrors.images && (
                  <p className="mt-2 text-sm text-red-600" role="alert">
                    {fieldErrors.images}
                  </p>
                )}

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

                        {index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-1 text-[10px] font-semibold text-white">
                            {selectedFiles.length === 0
                              ? "Portada"
                              : "Imagen actual"}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => removeExistingImage(index)}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-600 shadow transition hover:bg-red-50"
                          aria-label="Quitar fotografía"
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
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-xs text-gray-500">
                  {existingImages.length + selectedFiles.length} de 8 imágenes
                  seleccionadas.
                </p>
              </section>

              <section>
                <h3 className="mb-4 font-semibold text-gray-900">
                  Información básica
                </h3>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="field-type"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      ¿Qué vas a ofrecer?
                    </label>

                    <select
                      id="field-type"
                      value={form.type}
                      aria-invalid={!!fieldErrors.type}
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          type: event.target.value as OfferingType,
                          details: Object.fromEntries(
                            itemFields.map((field) => [
                              field.key,
                              previous.details[field.key] ??
                                (field.type === "boolean" ? false : ""),
                            ]),
                          ),
                        }));
                        clearFieldError("type");
                      }}
                      disabled={!!editing || availableTypes.length <= 1}
                      className={`w-full rounded-xl border bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-600 ${
                        fieldErrors.type ? "border-red-500" : "border-gray-200"
                      }`}
                    >
                      {selectedTypeOptions.map((type) => (
                        <option key={type} value={type}>
                          {TYPE_LABELS[type]}
                          {editing && !availableTypes.includes(type)
                            ? " (tipo actual)"
                            : ""}
                        </option>
                      ))}
                    </select>

                    {fieldErrors.type && (
                      <p className="mt-1 text-sm text-red-600" role="alert">
                        {fieldErrors.type}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-gray-500">
                      Productos y platos se guardan en el catálogo de productos.
                      Servicios, habitaciones y experiencias conservan su módulo.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="field-name"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Nombre *
                    </label>

                    <input
                      id="field-name"
                      maxLength={120}
                      value={form.name}
                      aria-invalid={!!fieldErrors.name}
                      aria-describedby={
                        fieldErrors.name ? "field-name-error" : undefined
                      }
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          name: event.target.value,
                        }));
                        clearFieldError("name");
                      }}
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
                      className={`w-full rounded-xl border px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                        fieldErrors.name ? "border-red-500" : "border-gray-200"
                      }`}
                    />

                    {fieldErrors.name && (
                      <p
                        id="field-name-error"
                        className="mt-1 text-sm text-red-600"
                        role="alert"
                      >
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-description"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Descripción{" "}
                      <span className="text-xs font-normal text-gray-400">
                        (opcional)
                      </span>
                    </label>

                    <textarea
                      id="field-description"
                      rows={4}
                      maxLength={2000}
                      value={form.description}
                      aria-invalid={!!fieldErrors.description}
                      onChange={(event) => {
                        setForm((previous) => ({
                          ...previous,
                          description: event.target.value,
                        }));
                        clearFieldError("description");
                      }}
                      placeholder="Describe sus características, beneficios o lo que incluye..."
                      className={`w-full resize-y rounded-xl border px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                        fieldErrors.description
                          ? "border-red-500"
                          : "border-gray-200"
                      }`}
                    />

                    {fieldErrors.description && (
                      <p className="mt-1 text-sm text-red-600" role="alert">
                        {fieldErrors.description}
                      </p>
                    )}

                    <p className="mt-1 text-right text-xs text-gray-400">
                      {form.description.length}/2000
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="field-price"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Precio (COP) *
                    </label>

                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        $
                      </span>

                      <input
                        id="field-price"
                        type="number"
                        min="0"
                        step="1"
                        value={form.price}
                        aria-invalid={!!fieldErrors.price}
                        aria-describedby={
                          fieldErrors.price ? "field-price-error" : undefined
                        }
                        onChange={(event) => {
                          setForm((previous) => ({
                            ...previous,
                            price: event.target.value,
                          }));
                          clearFieldError("price");
                        }}
                        placeholder="85000"
                        className={`w-full rounded-xl border py-3 pl-8 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                          fieldErrors.price
                            ? "border-red-500"
                            : "border-gray-200"
                        }`}
                      />
                    </div>

                    {fieldErrors.price ? (
                      <p
                        id="field-price-error"
                        className="mt-1 text-sm text-red-600"
                        role="alert"
                      >
                        {fieldErrors.price}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-gray-500">
                        Ingresa el precio en pesos colombianos, sin puntos ni símbolos.
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {itemFields.length > 0 && (
                <section>
                  <h3 className="mb-1 font-semibold text-gray-900">
                    Detalles adicionales
                  </h3>

                  <p className="mb-4 text-sm text-gray-500">
                    Estos datos son opcionales, pero ayudan a que tus clientes
                    conozcan mejor lo que ofreces.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {itemFields.map((field) => {
                      const value =
                        form.details[field.key] ??
                        (field.type === "boolean" ? false : "");

                      const fieldError = fieldErrors[field.key];
                      const inputId = `field-${field.key}`;
                      const errorId = `${inputId}-error`;

                      return (
                        <div
                          key={field.key}
                          className={
                            field.type === "textarea"
                              ? "sm:col-span-2"
                              : ""
                          }
                        >
                          {field.type === "boolean" ? (
                            <>
                              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3">
                                <input
                                  id={inputId}
                                  type="checkbox"
                                  checked={value === true}
                                  aria-invalid={!!fieldError}
                                  aria-describedby={
                                    fieldError ? errorId : undefined
                                  }
                                  onChange={(event) => {
                                    setForm((previous) => ({
                                      ...previous,
                                      details: {
                                        ...previous.details,
                                        [field.key]: event.target.checked,
                                      },
                                    }));
                                    clearFieldError(field.key);
                                  }}
                                  className="h-4 w-4 accent-blue-600"
                                />

                                <span className="text-sm font-medium text-gray-700">
                                  {field.label}
                                </span>
                              </label>

                              {fieldError && (
                                <p
                                  id={errorId}
                                  className="mt-1 text-sm text-red-600"
                                  role="alert"
                                >
                                  {fieldError}
                                </p>
                              )}
                            </>
                          ) : (
                            <>
                              <label
                                htmlFor={inputId}
                                className="mb-2 block text-sm font-medium text-gray-700"
                              >
                                {field.label}
                              </label>

                              {field.type === "textarea" ? (
                                <textarea
                                  id={inputId}
                                  value={String(value)}
                                  aria-invalid={!!fieldError}
                                  aria-describedby={
                                    fieldError ? errorId : undefined
                                  }
                                  onChange={(event) => {
                                    setForm((previous) => ({
                                      ...previous,
                                      details: {
                                        ...previous.details,
                                        [field.key]: event.target.value,
                                      },
                                    }));
                                    clearFieldError(field.key);
                                  }}
                                  rows={3}
                                  className={`w-full rounded-xl border px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                                    fieldError
                                      ? "border-red-500"
                                      : "border-gray-200"
                                  }`}
                                />
                              ) : field.type === "select" ? (
                                <select
                                  id={inputId}
                                  value={String(value)}
                                  aria-invalid={!!fieldError}
                                  aria-describedby={
                                    fieldError ? errorId : undefined
                                  }
                                  onChange={(event) => {
                                    setForm((previous) => ({
                                      ...previous,
                                      details: {
                                        ...previous.details,
                                        [field.key]: event.target.value,
                                      },
                                    }));
                                    clearFieldError(field.key);
                                  }}
                                  className={`w-full rounded-xl border bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                                    fieldError
                                      ? "border-red-500"
                                      : "border-gray-200"
                                  }`}
                                >
                                  <option value="">
                                    Selecciona una opción
                                  </option>

                                  {(field.options ?? []).map((option) => (
                                    <option key={option} value={option}>
                                      {option}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  id={inputId}
                                  type={
                                    field.type === "number"
                                      ? "number"
                                      : field.type === "date"
                                        ? "date"
                                        : "text"
                                  }
                                  min={
                                    field.type === "number"
                                      ? "0"
                                      : undefined
                                  }
                                  value={String(value)}
                                  aria-invalid={!!fieldError}
                                  aria-describedby={
                                    fieldError ? errorId : undefined
                                  }
                                  onChange={(event) => {
                                    setForm((previous) => ({
                                      ...previous,
                                      details: {
                                        ...previous.details,
                                        [field.key]: event.target.value,
                                      },
                                    }));
                                    clearFieldError(field.key);
                                  }}
                                  className={`w-full rounded-xl border px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
                                    fieldError
                                      ? "border-red-500"
                                      : "border-gray-200"
                                  }`}
                                />
                              )}

                              {fieldError && (
                                <p
                                  id={errorId}
                                  className="mt-1 text-sm text-red-600"
                                  role="alert"
                                >
                                  {fieldError}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-gray-200 p-4 transition hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      active: event.target.checked,
                    }))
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
                        : `Crear ${typeLabel.toLowerCase()}`}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}