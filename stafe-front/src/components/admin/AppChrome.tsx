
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

  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      
      <div className="bg-gray-100">
        {children}
      </div>

      <BottomNavigation />
    </>
  );
}
