import Link from "next/link";

import { exploreNavigation } from "@/constants/navigation";

export function SidebarNav() {
  return (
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
  );
}