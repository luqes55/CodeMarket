import { notFound } from "next/navigation";
import UsersPage from "@/app/admin/usuarios/UsersPage";
import ComerciosPage from "../comercios/comerciosPage";
import ProductsPage from "../productos/ProductsPage";
import CategoriesPage from "../categorias/CategoriasPage";

const modules: Record<string, string> = {
  usuarios: "Usuarios",
  comercios: "Comercios",
  productos: "Productos",
  categorias: "Categorías",
  servicios: "Servicios",
  ofertas: "Ofertas",
  publicaciones: "Publicaciones",
  pedidos: "Pedidos",
  reportes: "Reportes",
  analiticas: "Analíticas",
  moderacion: "Moderación",
  notificaciones: "Notificaciones",
  configuracion: "Configuración",
};

export default async function AdminModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const title = modules[module];

  if (!title) {
    notFound();
  }

  if (module === "usuarios") {
    return <UsersPage />;
  }

  if (module === "comercios") {
    return <ComerciosPage />;
  }

  if (module === "productos") {
    return <ProductsPage />;
  }

  if (module === "categorias") {
    return <CategoriesPage />;
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <p className="text-sm font-medium text-neutral-500">
          Panel administrativo
        </p>

        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          {title}
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          Este módulo está preparado para implementar su funcionalidad.
        </p>
      </div>
    </div>
  );
}