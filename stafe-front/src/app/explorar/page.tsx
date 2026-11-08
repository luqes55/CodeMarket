import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Images,
  Store,
  Sparkles,
  Megaphone,
} from "lucide-react";

import ExploreSearch from "@/components/explorar/ExploreSearch";
import ExploreCategories from "@/components/explorar/ExploreCategories";
import FeaturedBusinesses from "@/components/explorar/FeaturedBusinesses";
import ExplorePromotions from "@/components/explorar/ExplorePromotions";

function SectionHeading({
  title,
  subtitle,
  icon: Icon,
  action,
}: {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#f15a24]">
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="text-base font-bold tracking-tight text-gray-900 sm:text-lg">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
          {subtitle}
        </p>
      </div>

      {action}
    </div>
  );
}

function EmptySection({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 px-5 py-8 text-center sm:py-10">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm">
        <Images size={21} />
      </div>

      <p className="text-sm font-semibold text-gray-700">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-gray-500 sm:text-sm">
        {description}
      </p>
    </div>
  );
}

/**
 * Marcador de carga mientras se resuelven los componentes cliente
 * que usan useSearchParams().
 */
function SectionFallback({ height = "h-24" }: { height?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full animate-pulse rounded-2xl bg-gray-100 ${height}`}
    />
  );
}

export default function ExplorePage() {
  return (
    <main className="min-h-screen bg-[#fafafa] pb-28">
      <div className="mx-auto w-full max-w-[1100px]">
        {/* Encabezado y búsqueda */}
        <header className="px-4 pb-6 pt-5 sm:px-6 sm:pb-8 sm:pt-8 lg:px-10 lg:pt-10">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-50 via-white to-orange-100/70 p-5 sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-orange-200/30 blur-3xl" />

            <div className="relative">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#e95722]">
                <Sparkles size={14} />
                Hecho para nuestra comunidad
              </div>

              <h1 className="max-w-xl text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl lg:text-4xl">
                Explora lo nuestro
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600 sm:text-base">
                Descubre comercios locales, encuentra promociones y conoce
                todo lo que ofrece nuestra comunidad.
              </p>

              <div className="mt-5 max-w-2xl sm:mt-6">
                <Suspense fallback={<SectionFallback height="h-12" />}>
                  <ExploreSearch />
                </Suspense>

                <Link
                  href="/buscar"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#f15a24] transition hover:text-orange-700 sm:text-sm"
                >
                  Ver todos los resultados
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Categorías */}
        <section className="border-t border-gray-100 bg-white px-4 py-6 sm:px-6 sm:py-7 lg:px-10">
          <SectionHeading
            title="Explora por categoría"
            subtitle="Encuentra rápidamente lo que buscas"
            icon={Store}
          />

          <Suspense fallback={<SectionFallback height="h-20" />}>
            <ExploreCategories />
          </Suspense>
        </section>

        {/* Negocios */}
        <section className="border-t border-gray-100 bg-white px-4 py-6 sm:px-6 sm:py-7 lg:px-10">
          <Suspense fallback={<SectionFallback height="h-48" />}>
            <FeaturedBusinesses />
          </Suspense>
        </section>

        {/* Promociones */}
        <section className="border-t border-gray-100 bg-white px-4 py-6 sm:px-6 sm:py-7 lg:px-10">
          <SectionHeading
            title="Promociones para ti"
            subtitle="Descubre ofertas de los negocios locales"
            icon={Megaphone}
          />

          <Suspense fallback={<SectionFallback height="h-48" />}>
            <ExplorePromotions />
          </Suspense>
        </section>

        {/* Publicaciones */}
        <section className="border-t border-gray-100 bg-white px-4 py-6 sm:px-6 sm:py-7 lg:px-10">
          <SectionHeading
            title="Descubre publicaciones"
            subtitle="Novedades e historias de nuestra comunidad"
            icon={Images}
          />

          <EmptySection
            title="Muy pronto, más contenido para descubrir"
            description="Aquí podrás explorar las publicaciones de la comunidad sin duplicar el contenido del feed."
          />
        </section>
      </div>
    </main>
  );
}