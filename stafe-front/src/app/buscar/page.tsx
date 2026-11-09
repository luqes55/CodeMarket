"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  X,
  LoaderCircle,
  Users,
  Store,
  Tag,
  FileText,
  CalendarDays,
  Megaphone,
  ArrowRight,
  SearchX,
} from "lucide-react";

import { apiFetch } from "@/lib/api";

interface ImageValue {
  url?: string;
}

interface Person {
  _id: string;
  username?: string;
  name?: string;
  isVerified?: boolean;
  avatar?: ImageValue | string | null;
}

interface CategoryResult {
  _id: string;
  name: string;
  description?: string;
  itemLabel?: string;
}

interface BusinessResult {
  _id: string;
  name: string;
  description?: string;
  address?: string;
  image?: ImageValue | string | null;
  logo?: string;
  coverImage?: string;
  category?: CategoryResult | string | null;
}

interface PostAuthor {
  _id?: string;
  name?: string;
  username?: string;
  isVerified?: boolean;
  avatar?: ImageValue | string | null;
  image?: ImageValue | string | null;
}

interface PostResult {
  _id: string;
  content?: string;
  type: "post" | "promotion" | "event";
  images?: Array<ImageValue | string>;
  author?: PostAuthor | string | null;
  business?: BusinessResult | string | null;
  createdAt?: string;
  promotionEndsAt?: string;
}

interface SearchResponse {
  query: string;
  people: Person[];
  categories: CategoryResult[];
  businesses: BusinessResult[];
  posts: PostResult[];
  promotions: PostResult[];
}

function getImageUrl(
  value?: ImageValue | string | null,
): string | null {
  if (typeof value === "string") return value;
  return value?.url || null;
}

function getBusinessImage(business: BusinessResult): string | null {
  return (
    getImageUrl(business.coverImage) ||
    getImageUrl(business.logo) ||
    getImageUrl(business.image)
  );
}

function getAuthorName(
  author?: PostAuthor | string | null,
): string {
  if (!author) return "Usuario";
  if (typeof author === "string") return "Usuario";
  return author.name || author.username || "Usuario";
}

function getAuthorUsername(
  author?: PostAuthor | string | null,
): string | null {
  if (!author || typeof author === "string") return null;
  return author.username || null;
}

function getCategoryName(
  category?: CategoryResult | string | null,
): string {
  if (!category) return "Sin categoría";
  if (typeof category === "string") return "Categoría";
  return category.name || "Sin categoría";
}

function getBusinessName(
  business?: BusinessResult | string | null,
): string | null {
  if (!business || typeof business === "string") return null;
  return business.name || null;
}

function SectionHeading({
  icon,
  title,
  count,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="text-gray-600">{icon}</span>
        <h2 className="font-semibold text-gray-900">{title}</h2>
      </div>

      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
        {count}
      </span>
    </div>
  );
}

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { getToken } = useAuth();

  const query = (searchParams.get("q") || "").trim();

  const [searchInput, setSearchInput] = useState(query);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    let cancelled = false;

    async function runSearch() {
      if (query.length < 2) {
        setResults(null);
        setError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setResults(null);

      try {
        const token = await getToken();

        // La ruta debe empezar con "/", igual que el resto de llamadas a la API.
        const response = await apiFetch<SearchResponse>(
          token,
          `/search?q=${encodeURIComponent(query)}`,
        );

        if (!cancelled) {
          setResults({
            query: response.query ?? query,
            people: response.people ?? [],
            categories: response.categories ?? [],
            businesses: response.businesses ?? [],
            posts: response.posts ?? [],
            promotions: response.promotions ?? [],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No fue posible realizar la búsqueda.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void runSearch();

    return () => {
      cancelled = true;
    };
  }, [query, getToken, retryKey]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextQuery = searchInput.trim();

    if (nextQuery.length < 2) return;

    if (nextQuery === query) {
      setRetryKey((current) => current + 1);
      return;
    }

    router.push(`/buscar?q=${encodeURIComponent(nextQuery)}`);
  }

  function clearSearch() {
    setSearchInput("");
    setResults(null);
    setError("");
    router.push("/buscar");
  }

  function searchCategory(categoryName: string) {
    setSearchInput(categoryName);
    router.push(`/buscar?q=${encodeURIComponent(categoryName)}`);
  }

  const totalResults = results
    ? results.people.length +
      results.categories.length +
      results.businesses.length +
      results.posts.length +
      results.promotions.length
    : 0;

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-24 pt-5 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Buscar</h1>
        <p className="mt-1 text-sm text-gray-500">
          Encuentra personas, categorías, comercios y publicaciones.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-3 py-2 shadow-sm focus-within:border-gray-400">
          <Search className="h-5 w-5 shrink-0 text-gray-400" />

          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="¿Qué quieres encontrar?"
            maxLength={100}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400"
            aria-label="Buscar en Vitrina Comercial"
          />

          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Limpiar búsqueda"
              className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="submit"
            disabled={searchInput.trim().length < 2}
            className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Buscar
          </button>
        </div>

        <p className="mt-2 text-xs text-gray-400">
          Escribe al menos 2 caracteres.
        </p>
      </form>

      {!query && (
        <div className="rounded-2xl border border-dashed border-gray-300 px-5 py-12 text-center">
          <Search className="mx-auto mb-3 h-9 w-9 text-gray-300" />
          <h2 className="font-semibold text-gray-800">
            ¿Qué estás buscando?
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            Busca por nombre, categoría, comercio o palabras relacionadas
            con publicaciones y promociones.
          </p>
        </div>
      )}

      {query.length === 1 && (
        <p className="text-sm text-gray-500">
          Escribe al menos otro carácter para comenzar la búsqueda.
        </p>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Buscando resultados...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-700">
            No pudimos completar la búsqueda.
          </p>
          <p className="mt-1 break-words text-xs text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => setRetryKey((current) => current + 1)}
            className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
          >
            Intentar de nuevo
          </button>
        </div>
      )}

      {!loading && !error && query.length >= 2 && results && (
        <div className="space-y-8">
          <div className="text-sm text-gray-500">
            Resultados para{" "}
            <span className="font-semibold text-gray-900">
              “{query}”
            </span>
            <span className="ml-2">
              · {totalResults}{" "}
              {totalResults === 1 ? "resultado" : "resultados"}
            </span>
          </div>

          {/* Categorías: solo si existen coincidencias */}
          {results.categories.length > 0 && (
            <section>
              <SectionHeading
                icon={<Tag className="h-5 w-5" />}
                title="Categorías"
                count={results.categories.length}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {results.categories.map((category) => (
                  <button
                    key={category._id}
                    type="button"
                    onClick={() => searchCategory(category.name)}
                    className="group flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-left transition hover:border-gray-400 hover:shadow-sm"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <Tag className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-gray-900">
                        {category.name}
                      </p>

                      {category.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                          {category.description}
                        </p>
                      )}
                    </div>

                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:translate-x-1" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Comercios: solo si existen coincidencias */}
          {results.businesses.length > 0 && (
            <section>
              <SectionHeading
                icon={<Store className="h-5 w-5" />}
                title="Comercios"
                count={results.businesses.length}
              />

              <div className="space-y-3">
                {results.businesses.map((business) => {
                  const image = getBusinessImage(business);

                  return (
                    <Link
                      key={business._id}
                      href={`/comercios/${encodeURIComponent(business.name.trim())}`}
                      className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 transition hover:border-gray-400 hover:shadow-sm"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={business.name}
                          loading="lazy"
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                          <Store className="h-6 w-6" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-gray-900">
                          {business.name}
                        </h3>

                        <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                          {business.description ||
                            business.address ||
                            "Consulta la información de este comercio."}
                        </p>

                        <span className="mt-1 inline-block text-xs text-amber-700">
                          {getCategoryName(business.category)}
                        </span>
                      </div>

                      <ArrowRight className="h-4 w-4 shrink-0 text-gray-400" />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Personas: solo si existen coincidencias */}
          {results.people.length > 0 && (
            <section>
              <SectionHeading
                icon={<Users className="h-5 w-5" />}
                title="Personas"
                count={results.people.length}
              />

              <div className="space-y-3">
                {results.people.map((person) => {
                  const avatar = getImageUrl(person.avatar);

                  return (
                    <Link
                      key={person._id}
                      href={
                        person.username
                          ? `/usuario/${encodeURIComponent(person.username)}`
                          : `/usuario/${person._id}`
                      }
                      className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 transition hover:border-gray-400 hover:shadow-sm"
                    >
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={person.name || "Usuario"}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-500">
                          {(person.name || person.username || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-gray-900">
                          {person.name || person.username || "Usuario"}
                          {person.isVerified && (
                            <span className="ml-1 text-blue-600">✓</span>
                          )}
                        </p>

                        {person.username && (
                          <p className="truncate text-sm text-gray-500">
                            @{person.username}
                          </p>
                        )}
                      </div>

                      <ArrowRight className="h-4 w-4 shrink-0 text-gray-400" />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Promociones: solo si existen coincidencias */}
          {results.promotions.length > 0 && (
            <section>
              <SectionHeading
                icon={<Megaphone className="h-5 w-5" />}
                title="Promociones"
                count={results.promotions.length}
              />

              <div className="space-y-3">
                {results.promotions.map((post) => {
                  const image = getImageUrl(post.images?.[0]);
                  const authorName = getAuthorName(post.author);
                  const businessName = getBusinessName(post.business);

                  return (
                    <Link
                      key={post._id}
                      href={`/post/${post._id}`}
                      className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/40 p-3 transition hover:shadow-sm"
                    >
                      {image && (
                        <img
                          src={image}
                          alt="Imagen de la promoción"
                          loading="lazy"
                          className="h-24 w-24 shrink-0 rounded-xl object-cover"
                        />
                      )}

                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                          <Megaphone className="h-3 w-3" />
                          Promoción
                        </span>

                        <p className="mt-2 line-clamp-3 text-sm text-gray-800">
                          {post.content}
                        </p>

                        <p className="mt-2 truncate text-xs text-gray-500">
                          {businessName || authorName}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Publicaciones y eventos: solo si existen coincidencias */}
          {results.posts.length > 0 && (
            <section>
              <SectionHeading
                icon={<FileText className="h-5 w-5" />}
                title="Publicaciones y eventos"
                count={results.posts.length}
              />

              <div className="space-y-3">
                {results.posts.map((post) => {
                  const image = getImageUrl(post.images?.[0]);
                  const authorName = getAuthorName(post.author);
                  const authorUsername = getAuthorUsername(post.author);

                  return (
                    <Link
                      key={post._id}
                      href={`/post/${post._id}`}
                      className="flex gap-3 rounded-2xl border border-gray-200 bg-white p-3 transition hover:border-gray-400 hover:shadow-sm"
                    >
                      {image && (
                        <img
                          src={image}
                          alt="Imagen de la publicación"
                          loading="lazy"
                          className="h-24 w-24 shrink-0 rounded-xl object-cover"
                        />
                      )}

                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                          {post.type === "event" ? (
                            <>
                              <CalendarDays className="h-3 w-3" />
                              Evento
                            </>
                          ) : (
                            <>
                              <FileText className="h-3 w-3" />
                              Publicación
                            </>
                          )}
                        </span>

                        <p className="mt-2 line-clamp-3 text-sm text-gray-800">
                          {post.content}
                        </p>

                        <p className="mt-2 truncate text-xs text-gray-500">
                          {authorUsername
                            ? `@${authorUsername}`
                            : authorName}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Mensaje general: solo cuando no hay coincidencias en ninguna sección */}
          {totalResults === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 px-5 py-10 text-center">
              <SearchX className="mx-auto mb-3 h-9 w-9 text-gray-300" />

              <h2 className="font-semibold text-gray-800">
                No encontramos resultados
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Prueba con otro término o busca por el nombre de una categoría
                o comercio.
              </p>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
          <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
          Cargando búsqueda...
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}