
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import AdminShell from "@/components/admin/AdminShell";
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
    const user = await apiFetch<User>(
      token,
      "/users/me",
    );

    if (user.role !== "ADMIN") {
      redirect("/");
    }
  } catch (error) {
    console.error(
      "Error verificando acceso al panel administrativo:",
      error,
    );

    redirect("/sign-in");
  }

  return (
    <AdminShell>
      {children}
    </AdminShell>
  );
}
