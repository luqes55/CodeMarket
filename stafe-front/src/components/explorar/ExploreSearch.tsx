
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

export default function ExploreSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const search = query.trim();

    if (!search) {
      router.push("/buscar");
      return;
    }

    router.push(`/buscar?q=${encodeURIComponent(search)}`);
  }

  function clearSearch() {
    setQuery("");
  }

  return (
    <form onSubmit={handleSearch} className="w-full">
      <label htmlFor="explore-search" className="sr-only">
        Buscar negocios, productos, servicios y publicaciones
      </label>

      <div className="flex h-12 items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-4 transition focus-within:border-[#f15a24] focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-100">
        <Search
          size={21}
          aria-hidden="true"
          className="shrink-0 text-gray-500"
        />

        <input
          id="explore-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="¿Qué quieres encontrar?"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
        />

        {query.length > 0 && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Limpiar búsqueda"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        )}

        <button
          type="submit"
          aria-label="Buscar"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f15a24] text-white transition hover:bg-orange-600"
        >
          <Search size={18} />
        </button>
      </div>
    </form>
  );
}
