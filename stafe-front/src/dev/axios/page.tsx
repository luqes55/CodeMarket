"use client";

import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/services/users.service";

export default function Page() {
  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

  if (isLoading) return <p>Cargando...</p>;

  return (
    <div>
      {data.map((user: any) => (
        <p key={user.id}>{user.name}</p>
      ))}
    </div>
  );
}