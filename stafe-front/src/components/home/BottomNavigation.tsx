
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const { isSignedIn } = useAuth();

  const [createPostOpen, setCreatePostOpen] = useState(false);

  const navigation = [
    {
      label: "Inicio",
      icon: Home,
      active: true,
      route: "/",
      requiresAuth: false,
    },
    {
      label: "Explorar",
      icon: Compass,
      active: false,
      route: "/explorar",
      requiresAuth: false,
    },
    {
      label: "Publicar",
      icon: PlusSquare,
      active: false,
      route: "/publicar",
      requiresAuth: true,
    },
    {
      label: "Perfil",
      icon: User,
      active: false,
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
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-white">
        <div
          className={`mx-auto flex h-[80px] max-w-[600px] items-center px-2 ${
            visibleNavigation.length === 2
              ? "justify-center gap-12"
              : "justify-around"
          }`}
        >
          {visibleNavigation.map((item) => {
            const Icon = item.icon;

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

      {createPostOpen && (
        <CreatePostModal
          onClose={() => setCreatePostOpen(false)}
        />
      )}
    </>
  );
}
