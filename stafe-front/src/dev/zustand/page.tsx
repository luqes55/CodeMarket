"use client";

import { useFilterStore } from "@/store/filter.store";

export default function FilterPage() {
  const {
    search,
    category,
    setSearch,
    setCategory,
    clearFilters,
  } = useFilterStore();

  return (
    <div className="p-6 space-y-4">

      <input
        className="border p-2 rounded w-full"
        placeholder="Buscar negocio..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select
        className="border p-2 rounded w-full"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="">Todas</option>
        <option value="restaurant">Restaurantes</option>
        <option value="hotel">Hoteles</option>
        <option value="pharmacy">Farmacias</option>
      </select>

      <button
        onClick={clearFilters}
        className="bg-gray-700 text-white px-4 py-2 rounded"
      >
        Limpiar
      </button>

      <pre>
        {JSON.stringify(
          { search, category },
          null,
          2
        )}
      </pre>

    </div>
  );
}