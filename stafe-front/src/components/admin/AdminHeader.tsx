
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth, useClerk } from "@clerk/nextjs";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  Store,
  User,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import type { User as VitrinaUser } from "@/types/user";

export default function AdminHeader({
  onMenuClick,
}: {
  onMenuClick: () => void;
}) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { signOut } = useClerk();

  const [user, setUser] = useState<VitrinaUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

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
        console.error(
          "Error obteniendo el usuario de Vitrina:",
          error,
        );
      }
    }

    loadUser();
  }, [isLoaded, isSignedIn, getToken]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    if (menuOpen) {
      document.addEventListener(
        "mousedown",
        handleClickOutside,
      );
    }

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
    };
  }, [menuOpen]);

  async function handleSignOut() {
    setMenuOpen(false);

    await signOut({
      redirectUrl: "/",
    });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left side */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 md:hidden"
            aria-label="Abrir menú"
          >
            <Menu className="size-5" />
          </button>

          <div>
            <p className="text-sm font-medium">
              Administración
            </p>

            <p className="hidden text-xs text-neutral-500 sm:block">
              Control general de la plataforma
            </p>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="relative inline-flex size-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
            aria-label="Notificaciones"
          >
            <Bell className="size-[18px]" />

            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-neutral-900" />
          </button>

          {isLoaded && isSignedIn && (
            <div
              ref={menuRef}
              className="relative"
            >
              <button
                type="button"
                onClick={() =>
                  setMenuOpen((open) => !open)
                }
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-neutral-100"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                {user?.avatar?.url ? (
                  <img
                    src={user.avatar.url}
                    alt={user.name}
                    className="size-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-9 items-center justify-center rounded-full bg-neutral-200 text-neutral-600">
                    <User
                      className="size-5"
                      strokeWidth={1.8}
                    />
                  </div>
                )}

                <div className="hidden text-right sm:block">
                  <p className="max-w-[160px] truncate text-sm font-medium text-neutral-900">
                    {user?.name || "Administrador"}
                  </p>

                  <p className="text-xs text-neutral-500">
                    Administrador
                  </p>
                </div>

                <ChevronDown
                  className={`size-4 text-neutral-500 transition-transform ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 top-12 w-64 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg"
                  role="menu"
                >
                  <div className="border-b border-neutral-100 px-4 py-3">
                    <div className="flex items-center gap-3">
                      {user?.avatar?.url ? (
                        <img
                          src={user.avatar.url}
                          alt={user.name}
                          className="size-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex size-10 items-center justify-center rounded-full bg-neutral-200 text-neutral-600">
                          <User className="size-5" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-neutral-900">
                          {user?.name || "Administrador"}
                        </p>

                        <p className="truncate text-xs text-neutral-500">
                          {user?.email || ""}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-1.5">
                    <Link
                      href="/perfil"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-100"
                      role="menuitem"
                    >
                      <User className="size-4" />
                      <span>Mi perfil</span>
                    </Link>

                    <Link
                      href="/comercios"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-100"
                      role="menuitem"
                    >
                      <Store className="size-4" />
                      <span>Mis negocios</span>
                    </Link>

                    <Link
                      href="/configuracion"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-100"
                      role="menuitem"
                    >
                      <Settings className="size-4" />
                      <span>Configuración</span>
                    </Link>
                  </div>

                  <div className="border-t border-neutral-100 p-1.5">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                      role="menuitem"
                    >
                      <LogOut className="size-4" />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
