
"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  CheckCircle2,
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import { adminFetch } from "@/lib/admin-api";

type AdminCategory = {
  _id: string;
  name: string;
  description?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export default function CategoriesPage() {
  const { getToken } = useAuth();

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<AdminCategory | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const loadCategories = async () => {
    try {
      setLoading(true);

      const token = await getToken();

      if (!token) {
        throw new Error("No se pudo obtener el token de autenticación");
      }

      const data = await adminFetch<AdminCategory[]>(
        token,
        "admin/categories"
      );

      setCategories(data);
    } catch (error) {
      console.error("Error cargando categorías:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return categories;
    }

    return categories.filter((category) => {
      return (
        category.name.toLowerCase().includes(value) ||
        category.description?.toLowerCase().includes(value)
      );
    });
  }, [categories, search]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName("");
    setDescription("");
    setModalOpen(true);
  };

  const openEditModal = (category: AdminCategory) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || "");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) {
      return;
    }

    setModalOpen(false);
    setEditingCategory(null);
    setName("");
    setDescription("");
  };

  const saveCategory = async () => {
    if (!name.trim()) {
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        throw new Error("No se pudo obtener el token de autenticación");
      }

      const body = {
        name: name.trim(),
        description: description.trim(),
      };

      if (editingCategory) {
        const updated = await adminFetch<AdminCategory>(
          token,
          `admin/categories/${editingCategory._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(body),
          }
        );

        setCategories((current) =>
          current.map((category) =>
            category._id === updated._id ? updated : category
          )
        );
      } else {
        const created = await adminFetch<AdminCategory>(
          token,
          "admin/categories",
          {
            method: "POST",
            body: JSON.stringify(body),
          }
        );

        setCategories((current) => [created, ...current]);
      }

      closeModal();
    } catch (error) {
      console.error("Error guardando categoría:", error);
    } finally {
      setSaving(false);
    }
  };

  const toggleCategoryStatus = async (category: AdminCategory) => {
    try {
      setUpdatingId(category._id);

      const token = await getToken();

      if (!token) {
        throw new Error("No se pudo obtener el token de autenticación");
      }

      const updated = await adminFetch<AdminCategory>(
        token,
        `admin/categories/${category._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            active: !category.active,
          }),
        }
      );

      setCategories((current) =>
        current.map((item) =>
          item._id === updated._id ? updated : item
        )
      );
    } catch (error) {
      console.error("Error actualizando estado de categoría:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteCategory = async (category: AdminCategory) => {
    const confirmed = window.confirm(
      `¿Está seguro de eliminar la categoría "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(category._id);

      const token = await getToken();

      if (!token) {
        throw new Error("No se pudo obtener el token de autenticación");
      }

      await adminFetch(
        token,
        `admin/categories/${category._id}`,
        {
          method: "DELETE",
        }
      );

      setCategories((current) =>
        current.filter((item) => item._id !== category._id)
      );
    } catch (error) {
      console.error("Error eliminando categoría:", error);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-neutral-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-900 text-white">
              <FolderTree className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Categorías
              </h1>

              <p className="text-sm text-neutral-500">
                Administra las categorías disponibles en la plataforma.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          <Plus className="h-4 w-4" />
          Nueva categoría
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 shadow-sm">
        <Search className="h-5 w-5 text-neutral-400" />

        <input
          type="text"
          placeholder="Buscar categoría..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="px-5 py-4 text-left font-medium text-neutral-600">
                  Categoría
                </th>

                <th className="px-5 py-4 text-left font-medium text-neutral-600">
                  Descripción
                </th>

                <th className="px-5 py-4 text-left font-medium text-neutral-600">
                  Estado
                </th>

                <th className="px-5 py-4 text-right font-medium text-neutral-600">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-neutral-500"
                  >
                    No se encontraron categorías.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => (
                  <tr
                    key={category._id}
                    className="border-b border-neutral-100 last:border-b-0"
                  >
                    <td className="px-5 py-4 font-medium text-neutral-900">
                      {category.name}
                    </td>

                    <td className="px-5 py-4 text-neutral-600">
                      {category.description || "Sin descripción"}
                    </td>

                    <td className="px-5 py-4">
                      {category.active === false ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                          <XCircle className="h-3.5 w-3.5" />
                          Inactiva
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Activa
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {/* Editar */}
                        <button
                          type="button"
                          onClick={() => openEditModal(category)}
                          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
                        >
                          <Pencil className="h-4 w-4" />
                          Editar
                        </button>

                        {/* Activar / Desactivar */}
                        <button
                          type="button"
                          disabled={updatingId === category._id}
                          onClick={() => toggleCategoryStatus(category)}
                          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            category.active === false
                              ? "border border-green-200 text-green-700 hover:bg-green-50"
                              : "border border-red-200 text-red-700 hover:bg-red-50"
                          }`}
                        >
                          {updatingId === category._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : category.active === false ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}

                          {category.active === false
                            ? "Activar"
                            : "Desactivar"}
                        </button>

                        {/* Eliminar */}
                        <button
                          type="button"
                          disabled={deletingId === category._id}
                          onClick={() => deleteCategory(category)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === category._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}

                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-neutral-900">
                  {editingCategory
                    ? "Editar categoría"
                    : "Nueva categoría"}
                </h2>

                <p className="text-xs text-neutral-500">
                  {editingCategory
                    ? "Actualiza la información de la categoría."
                    : "Registra una nueva categoría."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Nombre
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ej. Electrónica"
                  className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Descripción
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Descripción de la categoría..."
                  rows={4}
                  className="w-full resize-none rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-neutral-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-neutral-200 px-6 py-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={saveCategory}
                disabled={saving || !name.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}

                {editingCategory
                  ? "Guardar cambios"
                  : "Crear categoría"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
