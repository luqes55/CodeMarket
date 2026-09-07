import { SidebarNav } from "./sidebar-nav";

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-background lg:block">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto p-4">
        <div className="mb-6">
          <h2 className="text-sm font-semibold">
            Explorar
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Encuentra negocios y servicios.
          </p>
        </div>

        <SidebarNav />
      </div>
    </aside>
  );
}