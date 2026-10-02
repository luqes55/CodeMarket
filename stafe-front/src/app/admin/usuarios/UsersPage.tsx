
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { apiFetch } from "@/lib/api";

import {
  BadgeCheck,
  Pencil,
  Trash2,
  UserPlus,
} from "lucide-react";

interface User {
  _id: string;
  clerkId: string;
  name?: string;
  email?: string;
  role: "Cliente" | "ADMIN";
  phone?: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function UsersPage() {
  const {
    getToken,
    isLoaded,
    isSignedIn,
  } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] =
    useState(false);
  const [editingUser, setEditingUser] =
    useState<User | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Cliente",
  });

  const [creating, setCreating] = useState(false);

  /*
   * Cargar usuarios
   */
  useEffect(() => {
    const loadUsers = async () => {
      if (!isLoaded) return;

      if (!isSignedIn) {
        setError("No hay una sesión activa.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const token = await getToken();

        if (!token) {
          throw new Error(
            "No se pudo obtener el token de autenticación.",
          );
        }

        const data = await apiFetch<User[]>(
          token,
          "/users",
        );

        setUsers(data);
      } catch (err) {
        console.error(
          "Error cargando usuarios:",
          err,
        );

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar los usuarios.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [
    isLoaded,
    isSignedIn,
    getToken,
  ]);

  /*
   * Crear usuario
   */
  const createUser = async () => {
    if (!form.name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (!form.email.trim()) {
      setError(
        "El correo electrónico es obligatorio.",
      );
      return;
    }

    try {
      setCreating(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const data = await apiFetch<User>(
        token,
        "/users",
        {
          method: "POST",
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            phone:
              form.phone.trim() || undefined,
            role: form.role,
          }),
        },
      );

      setUsers((currentUsers) => [
        ...currentUsers,
        data,
      ]);

      setForm({
        name: "",
        email: "",
        phone: "",
        role: "Cliente",
      });

      setShowCreateModal(false);
    } catch (err) {
      console.error(
        "Error creando usuario:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo crear el usuario.",
      );
    } finally {
      setCreating(false);
    }
  };

  /*
   * Actualizar usuario
   */
  const updateUser = async () => {
    if (!editingUser) {
      return;
    }

    if (!form.name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (!form.email.trim()) {
      setError(
        "El correo electrónico es obligatorio.",
      );
      return;
    }

    try {
      setCreating(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const data = await apiFetch<User>(
        token,
        `/users/${editingUser._id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            phone:
              form.phone.trim() || undefined,
            role: form.role,
          }),
        },
      );

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user._id === editingUser._id
            ? data
            : user,
        ),
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        role: "Cliente",
      });

      setEditingUser(null);
      setShowCreateModal(false);
    } catch (err) {
      console.error(
        "Error actualizando usuario:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el usuario.",
      );
    } finally {
      setCreating(false);
    }
  };

  /*
   * Eliminar usuario
   */
  const deleteUser = async (
    user: User,
  ) => {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar al usuario "${user.name || user.email}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      await apiFetch(
        token,
        `/users/${user._id}`,
        {
          method: "DELETE",
        },
      );

      setUsers((currentUsers) =>
        currentUsers.filter(
          (currentUser) =>
            currentUser._id !== user._id,
        ),
      );
    } catch (err) {
      console.error(
        "Error eliminando usuario:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar el usuario.",
      );
    }
  };

  /*
   * Activar / quitar verificación
   */
  const toggleVerification = async (
    user: User,
  ) => {
    try {
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const data =
        await apiFetch<{
          isVerified: boolean;
        }>(
          token,
          `/users/${user._id}/verification`,
          {
            method: "PUT",
            body: JSON.stringify({
              isVerified:
                !user.isVerified,
            }),
          },
        );

      setUsers((currentUsers) =>
        currentUsers.map(
          (currentUser) =>
            currentUser._id === user._id
              ? {
                  ...currentUser,
                  isVerified:
                    data.isVerified,
                }
              : currentUser,
        ),
      );
    } catch (err) {
      console.error(
        "Error actualizando verificación:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la verificación.",
      );
    }
  };

  /*
   * Abrir modal de edición
   */
  const openEditModal = (
    user: User,
  ) => {
    setEditingUser(user);

    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: user.role || "Cliente",
    });

    setError("");
    setShowCreateModal(true);
  };

  /*
   * Cerrar modal
   */
  const closeModal = () => {
    if (creating) {
      return;
    }

    setShowCreateModal(false);
    setEditingUser(null);

    setForm({
      name: "",
      email: "",
      phone: "",
      role: "Cliente",
    });

    setError("");
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      {/* Encabezado */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">
            Panel administrativo
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
            Usuarios
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Gestiona los usuarios registrados en
            la plataforma.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingUser(null);

            setForm({
              name: "",
              email: "",
              phone: "",
              role: "Cliente",
            });

            setError("");
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-[#13c4c9] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10b1b6]"
        >
          <UserPlus className="size-4" />
          Nuevo usuario
        </button>
      </div>

      {/* Cargando */}
      {loading && (
        <div className="rounded-xl border border-neutral-200 bg-white p-8">
          <p className="text-sm text-neutral-500">
            Cargando usuarios...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-medium text-red-700">
            No se pudieron cargar los usuarios
          </p>

          <p className="mt-1 text-sm text-red-600">
            {error}
          </p>
        </div>
      )}

      {/* Tabla */}
      {!loading && !error && (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="border-b border-neutral-200 px-6 py-4">
            <p className="text-sm font-medium text-neutral-900">
              Usuarios registrados
            </p>

            <p className="mt-1 text-sm text-neutral-500">
              {users.length} usuario
              {users.length === 1
                ? ""
                : "s"}
            </p>
          </div>

          {users.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-neutral-500">
                No hay usuarios registrados.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50">
                  <tr>
                    <th className="px-6 py-3 font-medium text-neutral-600">
                      Usuario
                    </th>

                    <th className="px-6 py-3 font-medium text-neutral-600">
                      Correo
                    </th>

                    <th className="px-6 py-3 font-medium text-neutral-600">
                      Teléfono
                    </th>

                    <th className="px-6 py-3 font-medium text-neutral-600">
                      Rol
                    </th>

                    <th className="px-6 py-3 text-center font-medium text-neutral-600">
                      Verificación
                    </th>

                    <th className="px-6 py-3 text-center font-medium text-neutral-600">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-neutral-100">
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-neutral-900">
                            {user.name ||
                              "Sin nombre"}
                          </p>

                          <p className="mt-1 text-xs text-neutral-400">
                            {user.clerkId}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-neutral-600">
                        {user.email || "—"}
                      </td>

                      <td className="px-6 py-4 text-neutral-600">
                        {user.phone || "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">
                          {user.role}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {user.isVerified ? (
                            <>
                              <span className="flex items-center gap-1.5 text-sm font-medium text-[#13c4c9]">
                                <BadgeCheck className="size-4" />
                                Verificado
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  toggleVerification(
                                    user,
                                  )
                                }
                                title="Quitar verificación"
                                className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                              >
                                Quitar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                toggleVerification(
                                  user,
                                )
                              }
                              className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
                            >
                              Verificar
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(
                                user,
                              )
                            }
                            title="Editar usuario"
                            className="rounded-lg border p-2 hover:bg-gray-50"
                          >
                            <Pencil className="size-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              deleteUser(user)
                            }
                            title="Eliminar usuario"
                            className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="border-b border-neutral-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-neutral-900">
                {editingUser
                  ? "Editar usuario"
                  : "Nuevo usuario"}
              </h2>

              <p className="mt-1 text-sm text-neutral-500">
                {editingUser
                  ? "Actualiza la información del usuario."
                  : "Completa la información del usuario."}
              </p>
            </div>

            <div className="space-y-4 px-6 py-5">
              {/* Nombre */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Nombre
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#13c4c9]"
                  placeholder="Nombre completo"
                />
              </div>

              {/* Correo */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Correo electrónico
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#13c4c9]"
                  placeholder="correo@ejemplo.com"
                />
              </div>

              {/* Teléfono */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Teléfono
                </label>

                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-[#13c4c9]"
                  placeholder="+573001234567"
                />
              </div>

              {/* Rol */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Rol
                </label>

                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#13c4c9]"
                >
                  <option value="Cliente">
                    Cliente
                  </option>

                  <option value="ADMIN">
                    Administrador
                  </option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-neutral-200 px-6 py-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={creating}
                className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={
                  editingUser
                    ? updateUser
                    : createUser
                }
                disabled={creating}
                className="rounded-lg bg-[#13c4c9] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10b1b6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating
                  ? editingUser
                    ? "Guardando..."
                    : "Creando..."
                  : editingUser
                    ? "Guardar cambios"
                    : "Crear usuario"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}