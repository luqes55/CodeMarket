
"use client";

import { FormEvent, useState } from "react";
import { Loader2, Store, UserRound } from "lucide-react";

import { useVisitor } from "./VisitorProvider";

export default function VisitorWelcomeModal() {
  const {
    needsRegistration,
    createVisitor,
    dismissVisitorPrompt,
  } = useVisitor();

  const [displayName, setDisplayName] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  if (!needsRegistration) {
    return null;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const name = displayName.trim();

    if (!name) {
      setError(
        "Escribe tu nombre o selecciona 'Ahora no'.",
      );
      return;
    }

    if (name.length < 2) {
      setError(
        "El nombre debe tener al menos 2 caracteres.",
      );
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await createVisitor(name);
    } catch (err) {
      console.error(
        "Error registrando visitante:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar tu nombre.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleDismiss() {
    if (loading) {
      return;
    }

    setError(null);
    dismissVisitorPrompt();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Encabezado */}
        <div className="flex flex-col items-center px-6 pb-5 pt-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
            <Store
              size={30}
              className="text-[#f15a24]"
            />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            ¡Bienvenido a Vitrina Comercial!
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Explora los comercios, productos,
            servicios y publicaciones de nuestra
            comunidad.
          </p>
        </div>

        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          className="px-6 pb-6"
        >
          <label
            htmlFor="visitor-name"
            className="mb-2 block text-sm font-semibold text-gray-900"
          >
            ¿Cómo quieres que te llamemos?
          </label>

          <div className="relative">
            <UserRound
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="visitor-name"
              type="text"
              value={displayName}
              onChange={(event) => {
                setDisplayName(
                  event.target.value,
                );
                setError(null);
              }}
              placeholder="Ej. Carlos"
              maxLength={50}
              autoFocus
              disabled={loading}
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#f15a24] focus:bg-white disabled:opacity-50"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2">
              <p className="text-sm text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* Crear visitante */}
          <button
            type="submit"
            disabled={
              loading ||
              displayName.trim().length < 2
            }
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#f15a24] text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2
                  size={18}
                  className="animate-spin"
                />
                Preparando tu vitrina...
              </>
            ) : (
              "Entrar a la vitrina"
            )}
          </button>

          {/* Continuar sin identificarse */}
          <button
            type="button"
            onClick={handleDismiss}
            disabled={loading}
            className="mt-3 flex h-10 w-full items-center justify-center rounded-xl text-sm font-medium text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ahora no
          </button>

          <p className="mt-4 text-center text-xs leading-5 text-gray-400">
            Identificarte es opcional. Puedes
            explorar la vitrina sin crear una cuenta.
          </p>
        </form>
      </div>
    </div>
  );
}
