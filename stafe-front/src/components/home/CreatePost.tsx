"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Image as ImageIcon, Send } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export default function CreatePost() {
  const { getToken, isSignedIn } = useAuth();

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const text = content.trim();

    if (!text || loading) {
      return;
    }

    if (!isSignedIn) {
      setError("Debes iniciar sesión para publicar.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Obtener un token fresco justo antes de hacer la petición
      const token = await getToken();

      if (!token) {
        throw new Error(
          "No se pudo obtener el token de autenticación.",
        );
      }

      const response = await fetch(
        `${API_URL}/posts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            content: text,
            type: "post",
            images: [],
          }),
        },
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "No se pudo crear la publicación",
        );
      }

      setContent("");

      window.location.reload();
    } catch (err) {
      console.error(
        "Error creando publicación:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo crear la publicación",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="border-b border-gray-100 bg-white px-4 py-4">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-500">
            Tú
          </div>

          <div className="min-w-0 flex-1">
            <textarea
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              placeholder="¿Qué quieres compartir?"
              rows={3}
              disabled={loading}
              className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#f15a24]"
            />

            {error && (
              <p className="mt-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                disabled
                className="flex items-center gap-2 text-sm text-gray-400"
              >
                <ImageIcon size={18} />
                Imagen
              </button>

              <button
                type="submit"
                disabled={
                  loading || !content.trim()
                }
                className="flex items-center gap-2 rounded-full bg-[#f15a24] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={17} />

                {loading
                  ? "Publicando..."
                  : "Publicar"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}