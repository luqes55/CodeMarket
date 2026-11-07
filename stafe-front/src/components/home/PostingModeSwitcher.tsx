
"use client";

import { useCallback, useEffect, useState } from "react";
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
  image?: string | null;
};

type PostingContext = {
  mode: PostingMode;
  businessId: string | null;
  businessName: string | null;
  businessImage: string | null;
};

type PostingModeSwitcherProps = {
  embedded?: boolean;
  userName?: string;
  userEmail?: string;
  userImage?: string | null;
};

const DEFAULT_CONTEXT: PostingContext = {
  mode: "personal",
  businessId: null,
  businessName: null,
  businessImage: null,
};

function getImage(value: any): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value.url === "string") return value.url;
  return null;
}

function normalizeBusinesses(response: any): BusinessOption[] {
  const payload = response?.data ?? response;

  let candidates: any[] = [];

  if (Array.isArray(payload)) {
    candidates = payload;
  } else if (Array.isArray(payload?.businesses)) {
    candidates = payload.businesses;
  } else if (Array.isArray(payload?.items)) {
    candidates = payload.items;
  } else if (payload?.business && typeof payload.business === "object") {
    candidates = [payload.business];
  } else if (payload?._id || payload?.id) {
    candidates = [payload];
  }

  const seen = new Set<string>();

  return candidates
    .map((business): BusinessOption | null => {
      const id = String(business?._id ?? business?.id ?? "");
      const name = String(business?.name ?? "").trim();

      if (!id || !name || seen.has(id)) return null;

      seen.add(id);

      const image =
        getImage(business?.logo) ??
        getImage(business?.image) ??
        getImage(business?.coverImage);

      return { id, name, image };
    })
    .filter((business): business is BusinessOption => business !== null);
}

function normalizeContext(value: any): PostingContext {
  if (value?.mode === "business" && value?.businessId) {
    return {
      mode: "business",
      businessId: String(value.businessId),
      businessName:
        typeof value.businessName === "string" ? value.businessName : null,
      businessImage:
        typeof value.businessImage === "string" ? value.businessImage : null,
    };
  }

  return DEFAULT_CONTEXT;
}

function saveContext(context: PostingContext) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(context));
    window.dispatchEvent(
      new CustomEvent(CHANGE_EVENT, { detail: context }),
    );
  } catch (error) {
    console.error("No se pudo guardar el contexto de publicación:", error);
  }
}

export default function PostingModeSwitcher({
  embedded = false,
  userName = "Mi cuenta",
  userEmail = "",
  userImage,
}: PostingModeSwitcherProps) {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [businesses, setBusinesses] = useState<BusinessOption[]>([]);
  const [context, setContext] = useState<PostingContext>(DEFAULT_CONTEXT);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const applyContext = useCallback((nextContext: PostingContext) => {
    setContext(nextContext);
    saveContext(nextContext);
  }, []);

  // Carga el contexto guardado y escucha cambios hechos en otras partes de la app.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);

      if (stored) {
        setContext(normalizeContext(JSON.parse(stored)));
      }
    } catch (error) {
      console.error("No se pudo leer el contexto de publicación:", error);
      setContext(DEFAULT_CONTEXT);
    }

    const handleContextChange = (event: Event) => {
      const customEvent = event as CustomEvent<PostingContext>;
      setContext(normalizeContext(customEvent.detail));
    };

    window.addEventListener(CHANGE_EVENT, handleContextChange);

    return () => {
      window.removeEventListener(CHANGE_EVENT, handleContextChange);
    };
  }, []);

  // Carga los negocios del usuario autenticado.
  useEffect(() => {
    let cancelled = false;

    async function loadBusinesses() {
      if (!isLoaded) return;

      if (!isSignedIn) {
        if (!cancelled) {
          setBusinesses([]);
          setContext(DEFAULT_CONTEXT);
          setLoading(false);
        }
        return;
      }

      setLoading(true);

      try {
        const token = await getToken();

        if (!token) {
          if (!cancelled) setBusinesses([]);
          return;
        }

        const response = await apiFetch<any>(
          token,
          "/businesses/my-business",
        );

        if (!cancelled) {
          setBusinesses(normalizeBusinesses(response));
        }
      } catch (error) {
        console.error("Error obteniendo los negocios del usuario:", error);

        if (!cancelled) {
          setBusinesses([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadBusinesses();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken]);

  // Valida el contexto cuando ya se conocen los negocios del usuario.
  
  useEffect(() => {
    if (loading || !isLoaded || !isSignedIn) return;

    if (businesses.length === 0) {
      if (context.mode !== "personal") {
        setContext(DEFAULT_CONTEXT);
        saveContext(DEFAULT_CONTEXT);
      }

      setOpen(false);
      return;
    }

    // Si está en modo personal, respetar siempre esa elección.
    if (context.mode === "personal") {
      return;
    }

    // Si está en modo negocio, verificar que siga existiendo.
    const selectedBusiness = businesses.find(
      (business) => business.id === context.businessId,
    );

    if (!selectedBusiness) {
      setContext(DEFAULT_CONTEXT);
      saveContext(DEFAULT_CONTEXT);
      return;
    }

    // Actualizar el nombre o la imagen si cambiaron.
    const refreshedContext: PostingContext = {
      mode: "business",
      businessId: selectedBusiness.id,
      businessName: selectedBusiness.name,
      businessImage: selectedBusiness.image ?? null,
    };

    if (
      context.businessName !== refreshedContext.businessName ||
      context.businessImage !== refreshedContext.businessImage
    ) {
      setContext(refreshedContext);
      saveContext(refreshedContext);
    }
  }, [businesses, context, isLoaded, isSignedIn, loading]);


  function choosePersonal() {
    applyContext(DEFAULT_CONTEXT);
    setOpen(false);
  }

  function chooseBusiness(business: BusinessOption) {
    applyContext({
      mode: "business",
      businessId: business.id,
      businessName: business.name,
      businessImage: business.image ?? null,
    });

    setOpen(false);
  }

  if (!isLoaded || !isSignedIn) return null;

  const isBusiness = context.mode === "business";
  const canChooseMode = businesses.length > 0;

  const selectedImage = isBusiness
    ? context.businessImage
    : userImage ?? null;

  const selectedName = isBusiness
    ? context.businessName || "Mi negocio"
    : userName;

  const subtitle = isBusiness
    ? "Publicando como negocio"
    : userEmail || "Publicando como persona";

  return (
    <div className={`relative ${embedded ? "w-full" : "w-auto"}`}>
      <button
        type="button"
        onClick={() => {
          if (canChooseMode) setOpen((current) => !current);
        }}
        disabled={!canChooseMode}
        aria-expanded={canChooseMode ? open : undefined}
        aria-haspopup={canChooseMode ? "listbox" : undefined}
        className={[
          "flex w-full items-center gap-3 rounded-xl text-left transition",
          embedded
            ? "px-2 py-2 hover:bg-neutral-50"
            : "max-w-[220px] border border-neutral-200 bg-white px-3 py-2 hover:bg-neutral-50",
          canChooseMode ? "cursor-pointer" : "cursor-default",
        ].join(" ")}
      >
        {selectedImage ? (
          <img
            src={selectedImage}
            alt={selectedName || "Identidad de publicación"}
            className="size-10 shrink-0 rounded-full border border-neutral-200 object-cover"
          />
        ) : (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
            {isBusiness ? (
              <Store className="size-5" strokeWidth={1.8} />
            ) : (
              <User className="size-5" strokeWidth={1.8} />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-neutral-900">
            {selectedName}
          </p>

          <p className="truncate text-xs text-neutral-500">
            {subtitle}
          </p>
        </div>

        {canChooseMode && (
          <ChevronDown
            className={`size-4 shrink-0 text-neutral-500 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {open && canChooseMode && (
        <div
          className={[
            "z-50 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg",
            embedded
              ? "relative mt-1 w-full"
              : "absolute right-0 top-full mt-2 w-72",
          ].join(" ")}
          role="listbox"
          aria-label="Seleccionar identidad para publicar"
        >
          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
            Publicar como
          </p>

          <button
            type="button"
            role="option"
            aria-selected={context.mode === "personal"}
            onClick={choosePersonal}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-neutral-50"
          >
            {userImage ? (
              <img
                src={userImage}
                alt={userName}
                className="size-9 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                <User className="size-4" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-neutral-800">
                {userName}
              </p>
              <p className="text-xs text-neutral-500">Personal</p>
            </div>

            {context.mode === "personal" && (
              <Check className="size-4 shrink-0 text-[#f15a24]" />
            )}
          </button>

          <div className="my-1 border-t border-neutral-100" />

          <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
            Tus negocios
          </p>

          {businesses.map((business) => {
            const selected =
              context.mode === "business" &&
              context.businessId === business.id;

            return (
              <button
                key={business.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => chooseBusiness(business)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-neutral-50"
              >
                {business.image ? (
                  <img
                    src={business.image}
                    alt={business.name}
                    className="size-9 shrink-0 rounded-lg border border-neutral-200 object-cover"
                  />
                ) : (
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#f15a24]">
                    <Store className="size-4" />
                  </div>
                )}

                <span className="min-w-0 flex-1 truncate text-sm font-medium text-neutral-800">
                  {business.name}
                </span>

                {selected && (
                  <Check className="size-4 shrink-0 text-[#f15a24]" />
                )}
              </button>
            );
          })}

          <div className="my-1 border-t border-neutral-100" />

          <Link
            href="/mis-negocios"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#f15a24] transition hover:bg-orange-50"
          >
            <Store className="size-4" />
            Administrar mis negocios
          </Link>
        </div>
      )}
    </div>
  );
}
