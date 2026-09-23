import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";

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

  const response = await fetch(
    "http://localhost:3001/api/users/me",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    redirect("/sign-in");
  }

  const user = await response.json();

  if (user.role !== "ADMIN") {
    redirect("/");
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