"use client";

import { useAuth } from "@clerk/nextjs";

export default function Home() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <p>Cargando...</p>;
  }

  return (
    <main>
      {isSignedIn ? (
        <p>Usuario autenticado</p>
      ) : (
        <p>Usuario no autenticado</p>
      )}
    </main>
  );
}