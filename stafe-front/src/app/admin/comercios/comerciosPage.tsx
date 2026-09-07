
"use client";

import { useAuth } from "@clerk/nextjs";
import {
  Building2,
  CheckCircle2,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { adminFetch, type AdminBusiness } from "@/lib/admin-api";

export default function BusinessesPage() {
  const { getToken } = useAuth();

  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadBusinesses = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = await getToken();

      if (!token) {
        throw new Error("No se encontró el token de sesión.");
      }

      const result = await adminFetch<AdminBusiness[]>(
        token,
        "admin/businesses"
      );

      setBusinesses(result);
    } catch (e) {
      console.error("Error cargando comercios:", e);

      setError(
        e instanceof Error
          ? e.message
          : "No fue posible cargar los comercios."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, [getToken]);

  const filteredBusinesses = businesses.filter((business) => {
    const value = search.toLowerCase();

    return (
      business.name?.toLowerCase().includes(value) ||
      business.owner?.name?.toLowerCase().includes(value) ||
      business.owner?.email?.toLowerCase().includes(value) ||
      business.category?.name?.toLowerCase().includes(value)
    );
  });

  const toggleBusinessStatus = async (business: AdminBusiness) => {
    try {
      setUpdatingId(business._id);
      setError(null);

      const token = await getToken();

      if (!token) {
        throw new Error("No se encontró el token de sesión.");
      }

      const updatedBusiness = await adminFetch<AdminBusiness>(
        token,
        `admin/businesses/${business._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            active: !business.active,
          }),
        }
      );

      setBusinesses((current) =>
        current.map((item) =>
          item._id === business._id
            ? {
                ...item,
                ...updatedBusiness,
                active: !business.active,
              }
            : item
        )
      );
    } catch (e) {
      console.error("Error actualizando estado del comercio:", e);

      setError(
        e instanceof Error
          ? e.message
          : "No fue posible actualizar el estado del comercio."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      {/* Encabezado */}
      <section>
        <p className="mb-1 text-sm font-medium text-neutral-500">
          Administración
        </p>

        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Gestión de comercios
        </h1>

        <p className="mt-1 text-sm text-neutral-500">
          Consulta y administra el estado de los comercios registrados.
        </p>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Buscador */}
      <section className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar comercio..."
            className="w-full rounded-lg border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-400"
          />
        </div>
      </section>

      {/* Tabla */}
      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Comercio
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Descripción
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Propietario
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Categoría
                </th>

                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Estado
                </th>

                <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Acción
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-neutral-500">
                      <Loader2 className="size-4 animate-spin" />
                      Cargando comercios...
                    </div>
                  </td>
                </tr>
              ) : filteredBusinesses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center">
                    <Building2 className="mx-auto size-8 text-neutral-300" />

                    <p className="mt-3 text-sm font-medium text-neutral-600">
                      No hay comercios
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                      No se encontraron comercios con los criterios actuales.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBusinesses.map((business) => {
                  const isActive = business.active === true;
                  const isUpdating = updatingId === business._id;

                  return (
                    <tr
                      key={business._id}
                      className="transition hover:bg-neutral-50"
                    >
                      {/* Comercio */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
                            <Building2 className="size-4 text-neutral-500" />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-neutral-900">
                              {business.name || "Sin nombre"}
                            </p>

                            <p className="truncate text-xs text-neutral-400">
                                ID: {business._id}
                            </p>
                          </div>
                        </div>
                      </td>

                        {/* Descripción */}
                        <td className="px-5 py-4">
                            <p className="text-sm text-neutral-700">
                                {business.description || "Sin descripción"}
                            </p>
                        </td>

                      {/* Propietario */}
                      <td className="px-5 py-4">
                        <p className="text-sm text-neutral-700">
                          {business.owner?.name || "Sin propietario"}
                        </p>

                        <p className="text-xs text-neutral-400">
                          {business.owner?.email || "Sin correo"}
                        </p>
                      </td>

                      {/* Categoría */}
                      <td className="px-5 py-4">
                        <span className="text-sm text-neutral-600">
                          {business.category?.name || "Sin categoría"}
                        </span>
                      </td>

                      {/* Estado */}
                      <td className="px-5 py-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                            <CheckCircle2 className="size-3.5" />
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                            <XCircle className="size-3.5" />
                            Inactivo
                          </span>
                        )}
                      </td>

                      {/* Acción */}
                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              toggleBusinessStatus(business)
                            }
                            className={`inline-flex min-w-[105px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                              isActive
                                ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                                : "bg-green-700 text-white hover:bg-green-600"
                            }`}
                          >
                            {isUpdating ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : isActive ? (
                              <>
                                <XCircle className="size-3.5" />
                                Desactivar
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="size-3.5" />
                                Activar
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredBusinesses.length > 0 && (
          <div className="border-t border-neutral-100 px-5 py-3">
            <p className="text-xs text-neutral-500">
              {filteredBusinesses.length} comercio
              {filteredBusinesses.length !== 1 ? "s" : ""} encontrado
              {filteredBusinesses.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
