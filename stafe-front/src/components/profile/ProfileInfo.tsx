import { User } from "@/types/user";

interface ProfileInfoProps {
  user: User;
}

export default function ProfileInfo({
  user,
}: ProfileInfoProps) {
  const createdAt = new Date(
    user.createdAt
  ).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <section className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">
        Información del perfil
      </h2>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-sm text-gray-500">
            Correo electrónico
          </p>

          <p className="mt-1 font-medium text-gray-900">
            {user.email}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Teléfono
          </p>

          <p className="mt-1 font-medium text-gray-900">
            {user.phone || "No registrado"}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Tipo de usuario
          </p>

          <p className="mt-1 font-medium text-gray-900">
            {user.role}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Miembro desde
          </p>

          <p className="mt-1 font-medium text-gray-900">
            {createdAt}
          </p>
        </div>
      </div>
    </section>
  );
}