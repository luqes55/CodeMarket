
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Check, ChevronDown, Store, User } from "lucide-react";
import { apiFetch } from "@/lib/api";

const STORAGE_KEY = "vitrina_posting_context";
const CHANGE_EVENT = "vitrina:posting-mode-change";

type PostingMode = "personal" | "business";

type BusinessOption = {
  id: string;
  name: string;
  image?: string;
};

type PostingContext = {
  mode: PostingMode;
  businessId: string | null;
  businessName: string | null;
  businessImage: string | null;
};

const DEFAULT_CONTEXT: PostingContext = {
  mode: "personal",
  businessId: null,
  businessName: null,
  businessImage: null,
};

function normalizeBusinesses(response: any): BusinessOption[] {
  const data = response?.data ?? response;
  const candidates = Array.isArray(data)
    ? data
    : Array.isArray(data?.businesses)
      ? data.businesses
      : data?.business
        ? [data.business]
        : data && (data._id || data.id)
          ? [data]
          : [];

  return candidates
    .filter((item: any) => item && (item._id || item.id))
    .map((item: any) => ({
      id: String(item._id ?? item.id),
      name: item.name ?? "Mi negocio",
      image:
        item.logo?.url ??
        item.logo ??
        item.image?.url ??
        item.image ??
        item.coverImage?.url ??
        item.coverImage ??
        undefined,
    }));
}

function saveContext(context: PostingContext) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(context));
  window.dispatchEvent(
    new CustomEvent(CHANGE_EVENT, { detail: context }),
  );
}

export default function PostingModeSwitcher() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [businesses, setBusinesses] = useState<BusinessOption[]>([]);
  const [context, setContext] =
    useState<PostingContext>(DEFAULT_CONTEXT);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PostingContext;
        setContext({ ...DEFAULT_CONTEXT, ...parsed });
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }

    const handleModeChange = (event: Event) => {
      const customEvent = event as CustomEvent<PostingContext>;
      if (customEvent.detail) setContext(customEvent.detail);
    };

    window.addEventListener(CHANGE_EVENT, handleModeChange);
    return () => window.removeEventListener(CHANGE_EVENT, handleModeChange);
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setBusinesses([]);
      return;
    }

    let cancelled = false;

    async function loadBusinesses() {
      setLoading(true);
      try {
        const token = await getToken();
        if (!token) return;

        const response = await apiFetch<any>(
          token,
          "/businesses/my-business",
        );

        if (cancelled) return;

        const list = normalizeBusinesses(response);
        setBusinesses(list);

        // Si el negocio guardado ya no está disponible,
        // regresamos al modo personal.
        const selected = list.find(
          (business) => business.id === context.businessId,
        );

        if (context.mode === "business" && !selected) {
          const nextContext = {
            ...DEFAULT_CONTEXT,
            ...(list.length === 1
              ? {
                  businessId: list[0].id,
                  businessName: list[0].name,
                  businessImage: list[0].image ?? null,
                }
              : {}),
          };

          setContext(nextContext);
          saveContext(nextContext);
        } else if (selected) {
          const nextContext = {
            ...context,
            businessName: selected.name,
            businessImage: selected.image ?? null,
          };
          setContext(nextContext);
          saveContext(nextContext);
        }
      } catch (error) {
        console.error("Error obteniendo los negocios:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBusinesses();

    return () => {
      cancelled = true;
    };
    // La carga depende de la sesión; la selección se valida
    // contra los negocios devueltos por el servidor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isSignedIn, getToken]);

  if (!isLoaded || !isSignedIn) return null;

  function choosePersonal() {
    const nextContext = { ...DEFAULT_CONTEXT };
    setContext(nextContext);
    saveContext(nextContext);
    setOpen(false);
  }

  function chooseBusiness(business: BusinessOption) {
    const nextContext: PostingContext = {
      mode: "business",
      businessId: business.id,
      businessName: business.name,
      businessImage: business.image ?? null,
    };

    setContext(nextContext);
    saveContext(nextContext);
    setOpen(false);
  }

  const isBusinessMode = context.mode === "business";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex max-w-[230px] items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-left transition hover:bg-neutral-50"
      >
        {isBusinessMode && context.businessImage ? (
          <img
            src={context.businessImage}
            alt=""
            className="size-8 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[#f15a24]">
            {isBusinessMode ? <Store size={17} /> : <User size={17} />}
          </span>
        )}

        <span className="min-w-0 flex-1">
          <span className="block text-[10px] uppercase tracking-wide text-neutral-500">
            Publicando como
          </span>
          <span className="block truncate text-sm font-semibold text-neutral-900">
            {isBusinessMode
              ? context.businessName || "Negocio"
              : "Personal"}
          </span>
        </span>

        <ChevronDown size={16} className="shrink-0 text-neutral-500" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl">
          <button
            type="button"
            onClick={choosePersonal}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-neutral-50"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-neutral-100">
              <User size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-neutral-900">
                Modo personal
              </span>
              <span className="block text-xs text-neutral-500">
                Publicar con tu perfil
              </span>
            </span>
            {!isBusinessMode && <Check size={17} className="text-[#f15a24]" />}
          </button>

          <div className="my-1 border-t border-neutral-100" />

          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Tus negocios
          </p>

          {loading ? (
            <p className="px-3 py-3 text-sm text-neutral-500">
              Cargando negocios…
            </p>
          ) : businesses.length ? (
            <div className="max-h-56 overflow-y-auto">
              {businesses.map((business) => {
                const selected =
                  isBusinessMode && context.businessId === business.id;

                return (
                  <button
                    key={business.id}
                    type="button"
                    onClick={() => chooseBusiness(business)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-neutral-50"
                  >
                    {business.image ? (
                      <img
                        src={business.image}
                        alt=""
                        className="size-9 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[#f15a24]">
                        <Store size={18} />
                      </span>
                    )}

                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-neutral-800">
                      {business.name}
                    </span>

                    {selected && (
                      <Check size={17} className="text-[#f15a24]" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="px-3 py-2 text-sm text-neutral-500">
              No encontramos negocios asociados a tu cuenta.
            </p>
          )}

          <div className="mt-1 border-t border-neutral-100 pt-1">
            <Link
              href="/mis-negocios"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-[#f15a24] hover:bg-orange-50"
            >
              <Store size={17} />
              Gestionar mis negocios
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
