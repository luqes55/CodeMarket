"use client";

import { useAuth } from "@clerk/nextjs";
import {
  Activity,
  Building2,
  MessageSquare,
  Package,
  Store,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  adminFetch,
  type AdminDashboard,
} from "@/lib/admin-api";

export default function AdminDashboard() {
  const { getToken } = useAuth();

  const [data, setData] =
    useState<AdminDashboard | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const token = await getToken();

        if (!token) {
          throw new Error(
            "No se encontró el token de sesión."
          );
        }

        const result =
          await adminFetch<AdminDashboard>(
            token,
            "admin/dashboard"
          );

        if (!cancelled) {
          setData(result);
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? e.message
              : "No fue posible cargar el dashboard."
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [getToken]);

  const totals = data?.totals;

  const cards = [
    ["Usuarios", totals?.users ?? "—", Users],
    ["Comercios", totals?.businesses ?? "—", Store],
    ["Productos", totals?.products ?? "—", Package],
    ["Publicaciones", totals?.posts ?? "—", Activity],
    ["Categorías", totals?.categories ?? "—", Building2],
    ["Comentarios", totals?.comments ?? "—", MessageSquare],
  ] as const;

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <section>
        <p className="mb-1 text-sm font-medium text-neutral-500">
          Vitrina Comercial
        </p>

        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Panel administrativo
        </h1>

        <p className="mt-1 text-sm text-neutral-500">
          Datos obtenidos directamente del backend.
        </p>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value, Icon]) => (
          <article
            key={label}
            className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
          >
            <div className="flex size-10 items-center justify-center rounded-lg bg-neutral-100">
              <Icon className="size-5" />
            </div>

            <p className="mt-5 text-sm text-neutral-500">
              {label}
            </p>

            <p className="mt-1 text-2xl font-semibold">
              {value}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">
              Usuarios recientes
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              Últimos usuarios registrados en la plataforma.
            </p>
          </div>

          <Users className="size-5 text-neutral-400" />
        </div>

        <div className="mt-5 divide-y divide-neutral-100">
          {(data?.recent?.users ?? []).map((user) => (
            <div
              key={user._id}
              className="flex items-center gap-3 py-4 first:pt-0"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-neutral-100">
                <Users className="size-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {user.name || "Sin nombre"}
                </p>

                <p className="truncate text-xs text-neutral-500">
                  {user.email || "Sin correo"}
                </p>
              </div>

              <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium">
                {user.role}
              </span>
            </div>
          ))}

          {!data && !error && (
            <p className="py-4 text-sm text-neutral-400">
              Cargando información...
            </p>
          )}

          {data &&
            data.recent.users.length === 0 && (
              <p className="py-4 text-sm text-neutral-400">
                No hay usuarios registrados.
              </p>
            )}
        </div>
      </section>
    </div>
  );
}