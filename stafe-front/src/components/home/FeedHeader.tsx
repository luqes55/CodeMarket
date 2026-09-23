import { Bell, Search } from "lucide-react";

export default function FeedHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-white">
      <div className="mx-auto flex h-[68px] max-w-[600px] items-center justify-between px-5">
        <h1 className="text-[28px] font-bold tracking-tight">
          <span className="text-[#f15a24]">Vitrina</span>{" "}
          <span className="text-black">SF</span>
        </h1>

        <div className="flex items-center gap-5">
          <button
            type="button"
            aria-label="Buscar"
            className="text-black transition hover:text-[#f15a24]"
          >
            <Search size={25} strokeWidth={2} />
          </button>

          <button
            type="button"
            aria-label="Notificaciones"
            className="text-black transition hover:text-[#f15a24]"
          >
            <Bell size={25} strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
}