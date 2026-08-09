"use client";

import { useQuery } from "@tanstack/react-query";

interface Usuario {
  id: number;
  name: string;
  email: string;
  username: string;
}

async function obtenerUsuarios() {
  await new Promise((r) => setTimeout(r, 3000));

  const res = await fetch(
    "https://jsonplaceholder.typicode.com/userrs"
  );

  return res.json();
}

export default function PruebaPage() {
  const { data, isLoading, error } = useQuery<Usuario[]>({
    queryKey: ["usuarios"],
    queryFn: obtenerUsuarios,
  });

  if (isLoading) return <>Cargando...</>;

  if (error) return <>Ocurrió un error.</>;

  return (
    <div>
      <h1>Usuarios</h1>

      {data?.map((usuario) => (
        <div
          key={usuario.id}
          className="border p-3 rounded mb-2"
        >
          <p>{usuario.name}</p>
          <p>{usuario.email}</p>
        </div>
      ))}
    </div>
  );
}