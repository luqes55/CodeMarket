
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  Compass,
  Home,
  PlusSquare,
  User,
} from "lucide-react";

import CreatePostModal from "@/components/home/CreatePostModal";

export default function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn } = useAuth();

  const [createPostOpen, setCreatePostOpen] = useState(false);

  const navigation = [
    {
      label: "Inicio",
      icon: Home,
      route: "/",
      requiresAuth: false,
    },
    {
      label: "Explorar",
      icon: Compass,
      route: "/explorar",
      requiresAuth: false,
    },
    {
      label: "Publicar",
      icon: PlusSquare,
      route: "/publicar",
      requiresAuth: true,
    },
    {
      label: "Perfil",
      icon: User,
      route: "/perfil",
      requiresAuth: true,
    },
  ];

  function handleNavigation(
    label: string,
    route: string,
    requiresAuth: boolean,
  ) {
    if (requiresAuth && !isSignedIn) {
      router.push("/sign-in");
      return;
    }

    if (label === "Publicar") {
      setCreatePostOpen(true);
      return;
    }

    router.push(route);
  }

  const visibleNavigation = navigation.filter(
    (item) => !item.requiresAuth || isSignedIn,
  );

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white"
        aria-label="Navegación principal"
      >
        <div
          className={`mx-auto flex h-[80px] max-w-[600px] items-center px-2 ${
            visibleNavigation.length === 2
              ? "justify-center gap-12"
              : "justify-around"
          }`}
        >
          {visibleNavigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.route === "/"
                ? pathname === "/"
                : pathname === item.route ||
                  pathname.startsWith(`${item.route}/`);

            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  handleNavigation(
                    item.label,
                    item.route,
                    item.requiresAuth,
                  )
                }
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-w-[58px] flex-col items-center gap-1 transition-colors ${
                  isActive
                    ? "text-[#f15a24]"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Icon
                  size={23}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />

                <span
                  className={`text-[11px] ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {createPostOpen && (
        <CreatePostModal
          onClose={() => setCreatePostOpen(false)}
        />
      )}
    </>
  );
}
