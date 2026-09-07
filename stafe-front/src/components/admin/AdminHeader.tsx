"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { Bell, Menu } from "lucide-react";

export default function AdminHeader() {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 md:hidden"
            aria-label="Abrir menú"
          >
            <Menu className="size-5" />
          </button>
          <div>
            <p className="text-sm font-medium">Administración</p>
            <p className="hidden text-xs text-neutral-500 sm:block">
              Control general de la plataforma
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="relative inline-flex size-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
            aria-label="Notificaciones"
          >
            <Bell className="size-[18px]" />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-neutral-900" />
          </button>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium">{user?.fullName ?? "Administrador"}</p>
            <p className="text-xs text-neutral-500">Administrador</p>
          </div>
          <UserButton />
        </div>
      </div>
    </header>
  );
}
