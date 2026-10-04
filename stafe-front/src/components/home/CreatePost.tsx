"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Image as ImageIcon } from "lucide-react";
import CreatePostModal from "./CreatePostModal";

import { apiFetch } from "@/lib/api";
import type { User as VitrinaUser } from "@/types/user";

export default function CreatePost() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [user, setUser] = useState<VitrinaUser | null>(null);
  const [open, setOpen] = useState(false);
  const [openImagePicker, setOpenImagePicker] = useState(false);

  const avatarUrl =
    user?.avatar?.url || "/images/default-avatar.jfif";

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setUser(null);
      return;
    }

    async function loadUser() {
      try {
        const token = await getToken();

        if (!token) {
          return;
        }

        const currentUser = await apiFetch<VitrinaUser>(
          token,
          "/users/me",
        );

        setUser(currentUser);
      } catch (error) {
        console.error("Error obteniendo el usuario:", error);
      }
    }

    loadUser();
  }, [isLoaded, isSignedIn, getToken]);

  // Mientras Clerk determina el estado de autenticación,
  // no mostramos el componente.
  if (!isLoaded) {
    return null;
  }

  // Visitantes y usuarios anónimos no pueden publicar.
  if (!isSignedIn) {
    return null;
  }

  function handleOpen(imagePicker = false) {
    setOpenImagePicker(imagePicker);
    setOpen(true);
  }

  return (
    <>
      <section className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="flex items-center gap-3">

          {/* Avatar del usuario autenticado */}
          <img
            src={avatarUrl}
            alt={user?.name || "Usuario"}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />

          {/* Input visual */}
          <button
            type="button"
            onClick={() => handleOpen(false)}
            className="flex h-10 flex-1 items-center rounded-full bg-gray-100 px-4 text-left text-sm text-gray-500 transition hover:bg-gray-200"
          >
            ¿Qué quieres compartir?
          </button>

          {/* Imagen */}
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
          onClose={() => {
            setOpen(false);
            setOpenImagePicker(false);
          }}
        />
      )}
    </>
  );
}