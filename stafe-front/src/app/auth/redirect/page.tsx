"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthRedirectPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken } = useAuth();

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

        const response = await fetch(
          "http://localhost:3001/api/users/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          router.replace("/");
          return;
        }

        const user = await response.json();

        if (user.role === "ADMIN") {
          router.replace("/admin");
          return;
        }

        router.replace("/");
      } catch (error) {
        console.error("Error obteniendo el usuario:", error);
        router.replace("/");
      }
    }

    redirectUser();
  }, [isLoaded, isSignedIn, getToken, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-gray-500">
        Cargando...
      </p>
    </div>
  );
}