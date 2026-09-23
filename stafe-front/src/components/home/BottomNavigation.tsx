

"use client";

import { useRouter } from "next/navigation";
import {
  Bookmark,
  Compass,
  Home,
  PlusSquare,
  User,
} from "lucide-react";

const navigation = [
  {
    label: "Inicio",
    icon: Home,
    active: true,
  },
  {
    label: "Explorar",
    icon: Compass,
    active: false,
  },
  {
    label: "Publicar",
    icon: PlusSquare,
    active: false,
  },
  {
    label: "Guardados",
    icon: Bookmark,
    active: false,
  },
  {
    label: "Perfil",
    icon: User,
    active: false,
  },
];

export default function BottomNavigation() {
  const router = useRouter();

  function handleNavigation(label: string) {
    if (label === "Perfil") {
      router.push("/perfil");
    }
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-white">
      <div className="mx-auto flex h-[80px] max-w-[600px] items-center justify-around px-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavigation(item.label)}
              className={`flex min-w-[58px] flex-col items-center gap-1 ${
                item.active
                  ? "text-[#f15a24]"
                  : "text-gray-500"
              }`}
            >
              <Icon
                size={23}
                strokeWidth={item.active ? 2.5 : 1.8}
              />

              <span className="text-[11px] font-medium">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
