
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Image as ImageIcon, Store } from "lucide-react";
import CreatePostModal from "./CreatePostModal";
import { apiFetch } from "@/lib/api";
import type { User as VitrinaUser } from "@/types/user";

type PostingContext = {
  mode: "personal" | "business";
  businessId: string | null;
  businessName: string | null;
  businessImage: string | null;
};

const STORAGE_KEY = "vitrina_posting_context";
const CHANGE_EVENT = "vitrina:posting-mode-change";

const DEFAULT_CONTEXT: PostingContext = {
  mode: "personal",
  businessId: null,
  businessName: null,
  businessImage: null,
};

function readPostingContext(): PostingContext {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return DEFAULT_CONTEXT;

    const parsed = JSON.parse(stored);

    if (
      parsed?.mode !== "business" ||
      !parsed?.businessId
    ) {
      return DEFAULT_CONTEXT;
    }

    return {
      mode: "business",
      businessId: String(parsed.businessId),
      businessName: parsed.businessName ?? null,
      businessImage: parsed.businessImage ?? null,
    };
  } catch {
    return DEFAULT_CONTEXT;
  }
}

export default function CreatePost() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [user, setUser] = useState<VitrinaUser | null>(null);
  const [open, setOpen] = useState(false);
  const [openImagePicker, setOpenImagePicker] = useState(false);
  const [postingContext, setPostingContext] =
    useState<PostingContext>(DEFAULT_CONTEXT);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setUser(null);
      return;
    }

    let cancelled = false;

    async function loadUser() {
      try {
        const token = await getToken();

        if (!token) return;

        const currentUser = await apiFetch<VitrinaUser>(
          token,
          "/users/me",
        );

        if (!cancelled) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error("Error obteniendo el usuario:", error);
      }
    }

    void loadUser();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken]);

  // Mantener sincronizado el modo elegido en el Navbar.
  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setPostingContext(DEFAULT_CONTEXT);
      return;
    }

    const syncContext = () => {
      setPostingContext(readPostingContext());
    };

    syncContext();

    window.addEventListener(CHANGE_EVENT, syncContext);
    window.addEventListener("storage", syncContext);

    return () => {
      window.removeEventListener(CHANGE_EVENT, syncContext);
      window.removeEventListener("storage", syncContext);
    };
  }, [isLoaded, isSignedIn]);

  if (!isLoaded || !isSignedIn) {
    return null;
  }

  const isBusinessMode =
    postingContext.mode === "business" &&
    Boolean(postingContext.businessId);

  const displayName = isBusinessMode
    ? postingContext.businessName || "Mi negocio"
    : user?.name || "Usuario";

  const avatarUrl = isBusinessMode
    ? postingContext.businessImage ||
      "/images/default-avatar.jfif"
    : user?.avatar?.url ||
      "/images/default-avatar.jfif";

  function handleOpen(imagePicker = false) {
    // Leer de nuevo para evitar utilizar un contexto desactualizado.
    setPostingContext(readPostingContext());
    setOpenImagePicker(imagePicker);
    setOpen(true);
  }

  return (
    <>
      <section className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src={avatarUrl}
            alt={displayName}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />

          <button
            type="button"
            onClick={() => handleOpen(false)}
            className="flex h-10 flex-1 items-center gap-2 rounded-full bg-gray-100 px-4 text-left text-sm text-gray-500 transition hover:bg-gray-200"
          >
            {isBusinessMode && (
              <Store size={17} className="shrink-0" />
            )}

            <span className="truncate">
              {isBusinessMode
                ? `Publicar como ${displayName}`
                : "¿Qué quieres compartir?"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleOpen(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-orange-50 hover:text-[#f15a24]"
            aria-label="Agregar imagen"
          >
            <ImageIcon size={21} />
          </button>
        </div>
      </section>

      {open && (
        <CreatePostModal
          initialImagePicker={openImagePicker}
          businessId={
            isBusinessMode ? postingContext.businessId : null
          }
          businessName={
            isBusinessMode ? postingContext.businessName : null
          }
          businessImage={
            isBusinessMode ? postingContext.businessImage : null
          }
          onClose={() => {
            setOpen(false);
            setOpenImagePicker(false);
          }}
        />
      )}
    </>
  );
}
