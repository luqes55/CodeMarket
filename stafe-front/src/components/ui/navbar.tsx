
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  Store,
  User,
  X,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import type { User as VitrinaUser } from "@/types/user";
import PostingModeSwitcher from "../home/PostingModeSwitcher";

export default function Navbar() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { signOut } = useClerk();

  const [user, setUser] = useState<VitrinaUser | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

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
        console.error(
          "Error obteniendo el usuario de Vitrina:",
          error,
        );
      }
    }

    void loadUser();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setUnreadCount(0);
      return;
    }

    let cancelled = false;

    async function loadUnreadCount() {
      try {
        const token = await getToken();

        if (!token) return;

        const response = await apiFetch<{ count: number }>(
          token,
          "/notifications/unread-count",
        );

        if (!cancelled) {
          setUnreadCount(response.count);
        }
      } catch (error) {
        console.error(
          "Error obteniendo las notificaciones:",
          error,
        );
      }
    }

    void loadUnreadCount();

    const interval = setInterval(() => {
      void loadUnreadCount();
    }, 30000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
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
    setMobileOpen(false);

    await signOut({
      redirectUrl: "/",
    });
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex items-center"
        >
          <span className="text-xl font-bold tracking-tight text-neutral-900">
            Santa{" "}
            <span className="text-[#f15a24]">Fe</span>
          </span>
        </Link>

        {/* Navegación de escritorio */}
        <div className="hidden items-center gap-2 md:flex">
          {!isLoaded ? null : (
            <>
              {isSignedIn && <PostingModeSwitcher />}

              <Link
                href="/buscar"
                className="flex size-10 items-center justify-center rounded-lg text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Buscar"
                title="Buscar"
              >
                <Search
                  className="size-5"
                  strokeWidth={1.9}
                />
              </Link>

              <Link
                href="/notificaciones"
                className="relative flex size-10 items-center justify-center rounded-lg text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Notificaciones"
                title="Notificaciones"
              >
                <Bell
                  className="size-5"
                  strokeWidth={1.9}
                />

                {unreadCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full bg-[#f15a24] px-1 text-[10px] font-bold leading-4 text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>

              {!isSignedIn ? (
                <Link
                  href="/sign-in"
                  className="rounded-lg bg-[#f15a24] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#f15a24]/90"
                >
                  Iniciar sesión
                </Link>
              ) : (
                <div ref={menuRef} className="relative">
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
                        alt={user.name || "Mi perfil"}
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

                    <div className="hidden text-left lg:block">
                      <p className="max-w-[150px] truncate text-sm font-semibold text-neutral-900">
                        {user?.name || "Mi cuenta"}
                      </p>

                      <p className="text-[11px] text-neutral-500">
                        Mi perfil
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
                              alt={user.name || "Mi perfil"}
                              className="size-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex size-10 items-center justify-center rounded-full bg-neutral-200 text-neutral-600">
                              <User className="size-5" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-neutral-900">
                              {user?.name || "Mi cuenta"}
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
                          href="/mis-negocios"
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
            </>
          )}
        </div>

        {/* Acciones móviles */}
        <div className="flex items-center gap-1 md:hidden">
          {!isLoaded ? null : (
            <>
              <Link
                href="/buscar"
                className="flex size-10 items-center justify-center rounded-lg text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Buscar"
                title="Buscar"
              >
                <Search
                  className="size-5"
                  strokeWidth={1.9}
                />
              </Link>

              <Link
                href="/notificaciones"
                className="relative flex size-10 items-center justify-center rounded-lg text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Notificaciones"
                title="Notificaciones"
              >
                <Bell
                  className="size-5"
                  strokeWidth={1.9}
                />

                {unreadCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full bg-[#f15a24] px-1 text-[10px] font-bold leading-4 text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() =>
              setMobileOpen((open) => !open)
            }
            className="flex size-10 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100"
            aria-label={
              mobileOpen ? "Cerrar menú" : "Abrir menú"
            }
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white md:hidden">
          <div className="mx-auto max-w-[1200px] px-4 py-3">
            {!isLoaded ? null : !isSignedIn ? (
              <div className="flex flex-col items-center gap-2">
                <Link
                  href="/sign-in"
                  onClick={closeMobileMenu}
                  className="rounded-lg bg-[#f15a24] px-3 py-2.5 text-sm font-medium text-white hover:bg-[#f15a24]/90"
                >
                  Iniciar sesión
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                {/* Selector de identidad para publicar */}
                <div className="mb-3 border-b border-neutral-100 pb-3">
                  <PostingModeSwitcher />
                </div>

                <div className="mb-2 flex items-center gap-3 border-b border-neutral-100 px-2 pb-3">
                  {user?.avatar?.url ? (
                    <img
                      src={user.avatar.url}
                      alt={user.name || "Mi perfil"}
                      className="size-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-10 items-center justify-center rounded-full bg-neutral-200 text-neutral-600">
                      <User className="size-5" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {user?.name || "Mi cuenta"}
                    </p>

                    <p className="truncate text-xs text-neutral-500">
                      {user?.email || ""}
                    </p>
                  </div>
                </div>

                <Link
                  href="/perfil"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-100"
                >
                  <User className="size-4" />
                  Mi perfil
                </Link>

                <Link
                  href="/mis-negocios"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-100"
                >
                  <Store className="size-4" />
                  Mis negocios
                </Link>

                <Link
                  href="/configuracion"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-100"
                >
                  <Settings className="size-4" />
                  Configuración
                </Link>

                <div className="my-2 border-t border-neutral-100" />

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut className="size-4" />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
