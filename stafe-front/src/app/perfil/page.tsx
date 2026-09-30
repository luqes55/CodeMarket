"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

import { apiFetch } from "@/lib/api";
import { User } from "@/types/user";

import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileInfo from "@/components/profile/ProfileInfo";
import ProfilePosts from "@/components/profile/ProfilePosts";
import ProfileTabs from "@/components/profile/ProfileTabs";

export default function PerfilPage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      if (!isLoaded) {
        return;
      }

      if (!isSignedIn) {
        setError(
          "Debes iniciar sesión para ver tu perfil.",
        );
        setLoading(false);
        return;
      }

      try {
        const token = await getToken();

        if (!token) {
          throw new Error(
            "No se pudo obtener el token de autenticación.",
          );
        }

        const profile = await apiFetch<User>(
          token,
          "/users/me",
        );

        setUser(profile);
      } catch (error) {
        console.error(
          "Error cargando perfil:",
          error,
        );

        setError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar el perfil.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [isLoaded, isSignedIn, getToken]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border bg-white p-8 shadow-sm">
            <p className="text-gray-500">
              Cargando perfil...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-2">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="font-semibold text-red-700">
              Error al cargar el perfil
            </h1>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-gray-500">
              No se encontró información del usuario.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 ">
      <div className="mx-auto max-w-4xl">
        <ProfileHeader
          user={user}
          onUserUpdated={setUser}
        />

        <ProfileTabs user={user} />
      </div>
    </main>
  );
}