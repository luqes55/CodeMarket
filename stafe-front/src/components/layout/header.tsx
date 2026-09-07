import Link from "next/link";

import { Button } from "@/components/ui/button";

import { mainNavigation } from "@/constants/navigation";

import { MobileNav } from "./mobile-nav";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight"
          >
            Stafe Market
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {mainNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="hidden md:inline-flex"
          >
            Buscar
          </Button>

          <Button
            variant="outline"
            className="hidden md:inline-flex"
          >
            Iniciar sesión
          </Button>

          <MobileNav />
        </div>
      </div>
    </header>
  );
}