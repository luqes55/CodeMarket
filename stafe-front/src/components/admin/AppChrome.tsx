"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/ui/navbar";

export default function AppChrome() {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdmin) return null;

  return (
    <>
      <Navbar />
    </>
  );
}
