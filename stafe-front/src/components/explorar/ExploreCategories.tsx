
"use client";

import { useRouter } from "next/navigation";
import {
  Store,
  ShoppingBag,
  Tags,
  Utensils,
  Hotel,
  Sparkles,
  Wrench,
  Compass,
} from "lucide-react";

const categories = [
  { label: "Comercios", icon: Store, query: "comercios" },
  { label: "Productos", icon: ShoppingBag, query: "productos" },
  { label: "Ofertas", icon: Tags, query: "ofertas" },
  { label: "Restaurantes", icon: Utensils, query: "restaurantes" },
  { label: "Hoteles", icon: Hotel, query: "hoteles" },
  { label: "Belleza", icon: Sparkles, query: "belleza" },
  { label: "Servicios", icon: Wrench, query: "servicios" },
  { label: "Turismo", icon: Compass, query: "turismo" },
];

export default function ExploreCategories() {
  const router = useRouter();

  return (
    <div className="grid grid-cols-4 gap-x-2 gap-y-5">
      {categories.map(({ label, icon: Icon, query }) => (
        <button
          key={label}
          type="button"
          onClick={() =>
            router.push(`/buscar?q=${encodeURIComponent(query)}`)
          }
          className="group flex min-w-0 flex-col items-center gap-2"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#f15a24] transition group-hover:bg-orange-100 group-active:scale-95">
            <Icon size={24} strokeWidth={1.8} />
          </span>

          <span className="text-center text-xs font-medium text-gray-700">
            {label}
          </span>
        </button>
      ))}
    </div>
  );
}
