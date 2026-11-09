"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/ui/navbar";
import BottomNavigation from "@/components/home/BottomNavigation";

export default function AppChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Panel administrativo: no muestra Navbar ni BottomNavigation.
  const isAdmin =
    pathname === "/admin" || pathname.startsWith("/admin/");

  // Páginas donde la navegación inferior puede estorbar.
  const hideBottomNavigationRoutes = [
    "/publicar",
    "/crear",
    "/registro",
    "/iniciar-sesion",
    "/login",
    "/sign-up",
    "/sign-in",
  ];

  // Oculta también la navegación en subrutas, por ejemplo:
  // /publicar/producto o /publicar/servicio.
  const hideBottomNavigation = hideBottomNavigationRoutes.some(
    (route) =>
      pathname === route || pathname.startsWith(`${route}/`),
  );

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100">
        {children}
      </div>

      {!hideBottomNavigation && <BottomNavigation />}
    </>
  );
}