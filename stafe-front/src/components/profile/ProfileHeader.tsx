"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";

import { User } from "@/types/user";
import { apiFetch } from "@/lib/api";

interface ProfileHeaderProps {
  user: User;
  onUserUpdated: (user: User) => void;
}

interface EditProfileForm {
  name: string;
  phone: string;
}

export default function ProfileHeader({
  user,
  onUserUpdated,
}: ProfileHeaderProps) {
  const { getToken } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<EditProfileForm>({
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

      const updatedUser = await apiFetch<User>(
        token,
        "/users/me",
        {
          method: "PUT",
          body: JSON.stringify({
            name: form.name.trim(),
            phone: form.phone.trim() || undefined,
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

  return (
    <>
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {/* Portada */}
        <div className="h-32 bg-gradient-to-r from-slate-800 to-slate-600" />

        {/* Información */}
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="-mt-12 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-slate-200 text-3xl font-bold text-slate-600 shadow">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {user.name}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {user.email}
              </p>

              <span className="mt-3 inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                {user.role}
              </span>
            </div>

            <button
              type="button"
              onClick={handleOpenEdit}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              Editar perfil
            </button>
          </div>
        </div>
      </section>

      {/* Modal */}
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
    </>
  );
}