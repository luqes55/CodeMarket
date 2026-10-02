
"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { User } from "@/types/user";

export default function AuthRedirectPage() {
  const router = useRouter();
  const {
    isLoaded,
    isSignedIn,
    getToken,
  } = useAuth();

  useEffect(() => {
    async function redirectUser() {
      if (!isLoaded) return;

      if (!isSignedIn) {
        router.replace("/sign-in");
        return;
      }

      try {
        const token = await getToken();

        if (!token) {
          router.replace("/sign-in");
          return;
        }

        const user = await apiFetch<User>(
          token,
          "/users/me",
        );

        if (user.role === "ADMIN") {
          router.replace("/admin");
          return;
        }

        router.replace("/");
      } catch (error) {
        console.error(
          "Error obteniendo el usuario:",
          error,
        );

        router.replace("/");
      }
    }

    redirectUser();
  }, [
    isLoaded,
    isSignedIn,
    getToken,
    router,
  ]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-gray-500">
        Cargando...
      </p>
    </div>
  );
}
