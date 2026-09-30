
"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";

import { User } from "@/types/user";
import { apiFetch } from "@/lib/api";
import { BadgeCheck } from "lucide-react";

interface ProfileHeaderProps {
  user: User;
  onUserUpdated: (user: User) => void;
}

interface EditProfileForm {
  name: string;
  phone: string;
}

type ImageViewer =
  | {
      type: "avatar" | "cover";
      url: string;
      alt: string;
    }
  | null;

export default function ProfileHeader({
  user,
  onUserUpdated,
}: ProfileHeaderProps) {
  const { getToken } = useAuth();

  const avatarInputRef =
    useRef<HTMLInputElement>(null);

  const coverInputRef =
    useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [uploadingAvatar, setUploadingAvatar] =
    useState(false);

  const [uploadingCover, setUploadingCover] =
    useState(false);

  const [error, setError] =
    useState("");

  const [imageViewer, setImageViewer] =
    useState<ImageViewer>(null);

  const [form, setForm] =
    useState<EditProfileForm>({
      name: user.name || "",
      phone: user.phone || "",
    });

  function handleChange(
    field: keyof EditProfileForm,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleOpenEdit() {
    setForm({
      name: user.name || "",
      phone: user.phone || "",
    });

    setError("");
    setIsEditing(true);
  }

  function handleCancel() {
    setForm({
      name: user.name || "",
      phone: user.phone || "",
    });

    setError("");
    setIsEditing(false);
  }

  async function handleSave() {
    setError("");

    if (!form.name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const updatedUser =
        await apiFetch<User>(
          token,
          "/users/me",
          {
            method: "PUT",
            body: JSON.stringify({
              name: form.name.trim(),
              phone:
                form.phone.trim() ||
                undefined,
            }),
          },
        );

      onUserUpdated(updatedUser);

      setIsEditing(false);
    } catch (error) {
      console.error(
        "Error actualizando perfil:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el perfil.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");

    try {
      setUploadingAvatar(true);

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const formData = new FormData();

      formData.append("file", file);

      const updatedUser =
        await apiFetch<User>(
          token,
          "/users/me/avatar",
          {
            method: "POST",
            body: formData,
          },
        );

      onUserUpdated(updatedUser);
    } catch (error) {
      console.error(
        "Error actualizando avatar:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el avatar.",
      );
    } finally {
      setUploadingAvatar(false);

      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    }
  }

  async function handleCoverChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");

    try {
      setUploadingCover(true);

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const formData = new FormData();

      formData.append("file", file);

      const updatedUser =
        await apiFetch<User>(
          token,
          "/users/me/cover",
          {
            method: "POST",
            body: formData,
          },
        );

      onUserUpdated(updatedUser);
    } catch (error) {
      console.error(
        "Error actualizando portada:",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la portada.",
      );
    } finally {
      setUploadingCover(false);

      if (coverInputRef.current) {
        coverInputRef.current.value = "";
      }
    }
  }

  function openImageViewer(
    type: "avatar" | "cover",
  ) {
    if (type === "avatar" && user.avatar?.url) {
      setImageViewer({
        type: "avatar",
        url: user.avatar.url,
        alt: `Avatar de ${user.name}`,
      });

      return;
    }

    if (
      type === "cover" &&
      user.coverImage?.url
    ) {
      setImageViewer({
        type: "cover",
        url: user.coverImage.url,
        alt: "Portada del perfil",
      });
    }
  }

  function closeImageViewer() {
    setImageViewer(null);
  }

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (
        event.key === "Escape" &&
        imageViewer
      ) {
        closeImageViewer();
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [imageViewer]);

  return (
    <>
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {/* Portada */}
        <div className="relative h-32">
          {user.coverImage?.url ? (
            <button
              type="button"
              onClick={() =>
                openImageViewer("cover")
              }
              className="group absolute inset-0 h-full w-full cursor-zoom-in"
              aria-label="Ver portada en grande"
            >
              <img
                src={user.coverImage.url}
                alt="Portada del perfil"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />

              <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-sm font-medium text-white opacity-0 transition group-hover:bg-black/20 group-hover:opacity-100">
                Ver imagen
              </span>
            </button>
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-slate-800 to-slate-600" />
          )}

          {/* Botón cambiar portada */}
          <button
            type="button"
            onClick={() =>
              coverInputRef.current?.click()
            }
            disabled={uploadingCover}
            className="absolute right-4 top-4 z-10 rounded-lg bg-black/50 px-3 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-black/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploadingCover
              ? "Subiendo..."
              : "Cambiar portada"}
          </button>

          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleCoverChange}
          />
        </div>

        {/* Información */}
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="-mt-12">
            <div className="relative h-24 w-24">
              {user.avatar?.url ? (
                <button
                  type="button"
                  onClick={() =>
                    openImageViewer("avatar")
                  }
                  className="group relative flex h-24 w-24 cursor-zoom-in items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-200 text-3xl font-bold text-slate-600 shadow"
                  aria-label="Ver avatar en grande"
                >
                  <img
                    src={user.avatar.url}
                    alt={`Avatar de ${user.name}`}
                    className="h-full w-full object-cover"
                  />

                  <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                    Ver
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    avatarInputRef.current?.click()
                  }
                  disabled={uploadingAvatar}
                  className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-200 text-3xl font-bold text-slate-600 shadow"
                >
                  {user.name
                    ?.charAt(0)
                    .toUpperCase() || "U"}

                  <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-medium text-white opacity-0 transition hover:opacity-100">
                    {uploadingAvatar
                      ? "Subiendo..."
                      : "Cambiar"}
                  </span>
                </button>
              )}

              {/* Botón cambiar avatar */}
              {user.avatar?.url && (
                <button
                  type="button"
                  onClick={() =>
                    avatarInputRef.current?.click()
                  }
                  disabled={uploadingAvatar}
                  className="absolute -bottom-1 -right-1 z-10 rounded-full bg-slate-900 px-2 py-1 text-[10px] font-medium text-white shadow transition hover:bg-slate-700 disabled:opacity-60"
                >
                  {uploadingAvatar
                    ? "..."
                    : "Editar"}
                </button>
              )}
            </div>

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {user.name}
                </h1>

                {user.isVerified && (
                  <BadgeCheck
                    className="size-6 shrink-0 text-[#13c4c9]"
                    aria-label="Usuario verificado"
                  />
                )}
              </div>

              <p className="mt-1 text-sm text-gray-500">
                {user.email}
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenEdit}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              Editar perfil
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Modal editar perfil */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Editar perfil
              </h2>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="text-xl text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="mt-6 space-y-5">
              {/* Nombre */}
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Nombre
                </label>

                <input
                  id="profile-name"
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    handleChange(
                      "name",
                      event.target.value,
                    )
                  }
                  disabled={saving}
                  className="mt-2 w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
                />
              </div>

              {/* Correo */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Correo electrónico
                </label>

                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="mt-2 w-full rounded-lg border bg-gray-100 px-3 py-2 text-gray-500"
                />

                <p className="mt-1 text-xs text-gray-500">
                  El correo electrónico no se puede modificar desde aquí.
                </p>
              </div>

              {/* Teléfono */}
              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Teléfono
                </label>

                <input
                  id="profile-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    handleChange(
                      "phone",
                      event.target.value,
                    )
                  }
                  disabled={saving}
                  className="mt-2 w-full rounded-lg border px-3 py-2 outline-none focus:border-gray-500"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}
            </div>

            {/* Acciones */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Guardando..."
                  : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Visor de imágenes */}
      {imageViewer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={closeImageViewer}
        >
          {/* Botón cerrar */}
          <button
            type="button"
            onClick={closeImageViewer}
            className="absolute right-6 top-6 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-3xl text-white transition hover:bg-black/80"
            aria-label="Cerrar imagen"
          >
            ×
          </button>

          {/* Imagen */}
          <div
            className="flex h-full w-full items-center justify-center"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <img
              src={imageViewer.url}
              alt={imageViewer.alt}
              className="max-h-[95vh] max-w-[95vw] object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
