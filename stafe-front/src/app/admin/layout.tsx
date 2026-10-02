
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { apiFetch } from "@/lib/api";
import { User } from "@/types/user";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId, getToken } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const token = await getToken();

  if (!token) {
    redirect("/sign-in");
  }

  try {
    const user = await apiFetch<User>(token, "/users/me");

    if (user.role !== "ADMIN") {
      redirect("/");
    }
  } catch (error) {
    console.error("Error verificando acceso al panel administrativo:", error);
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#171717]">
      <AdminSidebar />

      <div className="min-h-screen md:pl-[272px]">
        <AdminHeader />

        <main className="px-4 pb-8 pt-5 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
