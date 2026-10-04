
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Boxes,
  Building2,
  ChartNoAxesCombined,
  FileBarChart,
  FileText,
  FolderTree,
  LayoutDashboard,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tags,
  Users,
  Wrench,
  X,
} from "lucide-react";

const primaryModules = [
  { label: "Resumen", href: "/admin", icon: LayoutDashboard },
  { label: "Usuarios", href: "/admin/usuarios", icon: Users },
  { label: "Comercios", href: "/admin/comercios", icon: Store },
  { label: "Productos", href: "/admin/productos", icon: Package },
  { label: "Categorías", href: "/admin/categorias", icon: FolderTree },
  { label: "Servicios", href: "/admin/servicios", icon: Wrench },
  { label: "Ofertas", href: "/admin/ofertas", icon: Tags },
  { label: "Publicaciones", href: "/admin/publicaciones", icon: FileText },
  { label: "Pedidos", href: "/admin/pedidos", icon: ShoppingBag },
];

const managementModules = [
  { label: "Reportes", href: "/admin/reportes", icon: FileBarChart },
  { label: "Analíticas", href: "/admin/analiticas", icon: ChartNoAxesCombined },
  { label: "Moderación", href: "/admin/moderacion", icon: ShieldCheck },
  { label: "Notificaciones", href: "/admin/notificaciones", icon: Bell },
  { label: "Configuración", href: "/admin/configuracion", icon: Settings },
];

function MenuItem({
  label,
  href,
  icon: Icon,
  pathname,
  onClick,
}: {
  label: string;
  href: string;
  icon: LucideIcon;
  pathname: string;
  onClick?: () => void;
}) {
  const active =
    href === "/admin"
      ? pathname === href
      : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
        active
          ? "bg-[#e9e7e2] font-medium text-neutral-900"
          : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
      }`}
    >
      <Icon
        className="size-[18px] shrink-0"
        strokeWidth={1.9}
      />

      <span className="truncate">
        {label}
      </span>
    </Link>
  );
}

function SidebarContent({
  pathname,
  onNavigate,
  showCloseButton = false,
  onClose,
}: {
  pathname: string;
  onNavigate?: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-3 px-2 py-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#13c4c9] text-white shadow-sm">
              <Store
                className="size-5"
                strokeWidth={2.1}
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-neutral-500">
                Panel administrativo
              </p>
            </div>
          </div>

          {showCloseButton && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              aria-label="Cerrar menú"
            >
              <X className="size-5" />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 pb-4">
        <label className="flex h-10 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 text-neutral-500 focus-within:border-neutral-400">
          <Search className="size-4 shrink-0" />

          <input
            type="search"
            placeholder="Buscar..."
            className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
            aria-label="Buscar en el panel administrativo"
          />
        </label>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          {primaryModules.map((item) => (
            <MenuItem
              key={item.href}
              {...item}
              pathname={pathname}
              onClick={onNavigate}
            />
          ))}
        </div>

        <div className="my-4 border-t border-neutral-100" />

        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-400">
          Administración
        </p>

        <div className="space-y-1">
          {managementModules.map((item) => (
            <MenuItem
              key={item.href}
              {...item}
              pathname={pathname}
              onClick={onNavigate}
            />
          ))}
        </div>
      </nav>

      <div className="border-t border-neutral-200 p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-neutral-600">
          <Boxes className="size-[18px]" />
          <span>Vitrina Comercial</span>
        </div>
      </div>
    </div>
  );
}

export default function AdminSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] border-r border-neutral-200 bg-white md:flex md:flex-col">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col border-r border-neutral-200 bg-white shadow-xl transition-transform duration-200 md:hidden ${
          open
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <SidebarContent
          pathname={pathname}
          onNavigate={onClose}
          showCloseButton
          onClose={onClose}
        />
      </aside>
    </>
  );
}
