import Link from "next/link";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { Button } from "@/components/ui/button";
import {
  exploreNavigation,
  mainNavigation,
} from "@/constants/navigation";

export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger>
        render={
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Abrir menú"
        />}
          <span className="text-xl">☰</span>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-[280px] sm:w-[320px]"
      >
        <SheetHeader>
          <SheetTitle>Stafe Market</SheetTitle>
        </SheetHeader>

        <div className="mt-8 space-y-8">
          <div>
            <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Navegación
            </h2>

            <nav className="space-y-1">
              {mainNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h2 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Explorar
            </h2>

            <nav className="space-y-1">
              {exploreNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}