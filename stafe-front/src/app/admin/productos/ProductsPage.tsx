"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Package,
  Search,
  XCircle,
} from "lucide-react";

import { adminFetch, AdminProduct } from "@/lib/admin-api";

export default function ProductsPage() {
  const { getToken } = useAuth();

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] =
    useState<AdminProduct | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const token = await getToken();

        if (!token) {
          throw new Error("No se pudo obtener el token de autenticación");
        }

        const data = await adminFetch<AdminProduct[]>(
          token,
          "admin/products"
        );

        setProducts(data);
      } catch (error) {
        console.error("Error cargando productos:", error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [getToken]);

  const filteredProducts = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return products;

    return products.filter((product) => {
      return (
        product.name?.toLowerCase().includes(value) ||
        product.description?.toLowerCase().includes(value) ||
        product.business?.name?.toLowerCase().includes(value)
      );
    });
  }, [products, search]);

  const toggleProductStatus = async (product: AdminProduct) => {
    try {
      setUpdatingId(product._id);

      const response = await fetch("/api/admin/token");

      if (!response.ok) {
        throw new Error("No se pudo obtener el token");
      }

      const { token } = await response.json();

      const updatedProduct = await adminFetch<AdminProduct>(
        token,
        `admin/products/${product._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            active: !product.active,
          }),
        }
      );

      setProducts((current) =>
        current.map((item) =>
          item._id === updatedProduct._id ? updatedProduct : item
        )
      );

      if (selectedProduct?._id === updatedProduct._id) {
        setSelectedProduct(updatedProduct);
      }
    } catch (error) {
      console.error("Error actualizando producto:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (price?: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(price ?? 0);
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-neutral-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-900 text-white">
            <Package className="h-5 w-5" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Productos
            </h1>

            <p className="text-sm text-neutral-500">
              Consulta y administra el estado de los productos registrados.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 shadow-sm">
        <Search className="h-5 w-5 text-neutral-400" />

        <input
          type="text"
          placeholder="Buscar por producto, descripción o comercio..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="px-5 py-4 text-left font-medium text-neutral-600">
                  Producto
                </th>

                <th className="px-5 py-4 text-left font-medium text-neutral-600">
                  Comercio
                </th>

                <th className="px-5 py-4 text-left font-medium text-neutral-600">
                  Precio
                </th>

                <th className="px-5 py-4 text-left font-medium text-neutral-600">
                  Estado
                </th>

                <th className="px-5 py-4 text-right font-medium text-neutral-600">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-neutral-500"
                  >
                    No se encontraron productos.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product._id}
                    className="border-b border-neutral-100 last:border-b-0"
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-neutral-900">
                        {product.name || "Sin nombre"}
                      </div>

                      {product.description && (
                        <div className="mt-1 max-w-md truncate text-xs text-neutral-500">
                          {product.description}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4 text-neutral-600">
                      {product.business?.name || "Sin comercio"}
                    </td>

                    <td className="px-5 py-4 font-medium text-neutral-800">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-5 py-4">
                      {product.active ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                          <XCircle className="h-3.5 w-3.5" />
                          Inactivo
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
                        >
                          <Eye className="h-4 w-4" />
                          Ver detalles
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === product._id}
                          onClick={() => toggleProductStatus(product)}
                          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            product.active
                              ? "border border-red-200 text-red-700 hover:bg-red-50"
                              : "border border-green-200 text-green-700 hover:bg-green-50"
                          }`}
                        >
                          {updatingId === product._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : product.active ? (
                            <XCircle className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}

                          {product.active ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-neutral-900">
                  Detalles del producto
                </h2>

                <p className="text-xs text-neutral-500">
                  Información registrada del producto
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              {selectedProduct.image && (
                <div className="overflow-hidden rounded-xl border border-neutral-200">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name || "Producto"}
                    className="h-48 w-full object-cover"
                  />
                </div>
              )}

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                  Producto
                </p>

                <p className="mt-1 text-base font-semibold text-neutral-900">
                  {selectedProduct.name || "Sin nombre"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                  Descripción
                </p>

                <p className="mt-1 text-sm text-neutral-600">
                  {selectedProduct.description || "Sin descripción"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                    Precio
                  </p>

                  <p className="mt-1 font-semibold text-neutral-900">
                    {formatPrice(selectedProduct.price)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                    Estado
                  </p>

                  <div className="mt-1">
                    {selectedProduct.active ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                        <XCircle className="h-3.5 w-3.5" />
                        Inactivo
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                  Comercio
                </p>

                <p className="mt-1 text-sm font-medium text-neutral-900">
                  {selectedProduct.business?.name || "Sin comercio"}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-neutral-200 px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
