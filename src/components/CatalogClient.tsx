"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { Product } from "@/lib/db";

interface CatalogClientProps {
  initialProducts: Product[];
  initialError: string | null;
}

function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;
}

export default function CatalogClient({
  initialProducts,
  initialError,
}: CatalogClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const priceRange = useMemo(() => {
    if (products.length === 0) return "-";
    const prices = products.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    if (min === max) return formatRupiah(min);
    return `${formatRupiah(min)} – ${formatRupiah(max)}`;
  }, [products]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const parsedPrice = Number(price);
    if (
      !name.trim() ||
      !description.trim() ||
      !Number.isInteger(parsedPrice) ||
      parsedPrice < 0
    ) {
      setErrorMsg("Lengkapi nama, harga bulat valid, dan deskripsi produk.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          price: parsedPrice,
          description: description.trim(),
        }),
      });

      const data = (await response.json()) as {
        product?: Product;
        error?: string;
      };

      if (!response.ok || !data.product) {
        throw new Error(data.error || "Gagal menambahkan produk.");
      }

      setProducts((prev) => [data.product!, ...prev]);
      setName("");
      setPrice("");
      setDescription("");
      setSuccessMsg(
        `Menu "${data.product.name}" berhasil disimpan ke database Postgres.`
      );
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number, productName: string) {
    setErrorMsg(null);
    setSuccessMsg(null);
    setDeletingId(id);

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Gagal menghapus produk.");
      }

      setProducts((prev) => prev.filter((item) => item.id !== id));
      setSuccessMsg(`Menu "${productName}" telah dihapus.`);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Gagal menghapus produk."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Ringkasan Statistik Katalog */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-stone-200/90 bg-white/90 p-4 shadow-sm backdrop-blur">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h10"
              />
            </svg>
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500">Total Menu</p>
            <p className="text-lg font-bold text-stone-900">
              {products.length} produk
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-stone-200/90 bg-white/90 p-4 shadow-sm backdrop-blur">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8c-2.21 0-4 1.12-4 2.5S9.79 13 12 13s4 1.12 4 2.5S14.21 18 12 18m0-10V6m0 12v-2"
              />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500">Kisaran Harga</p>
            <p className="text-sm font-bold text-stone-900 sm:text-base">
              {priceRange}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-stone-200/90 bg-white/90 p-4 shadow-sm backdrop-blur">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <ellipse cx="12" cy="5" rx="8" ry="3" />
              <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
              <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500">Penyimpanan</p>
            <p className="text-sm font-bold text-stone-900 sm:text-base">
              Postgres Marketplace
            </p>
          </div>
        </div>
      </div>

      {/* Grid Form & Daftar Menu */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Tambah Produk */}
        <section className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="border-b border-stone-100 bg-gradient-to-r from-amber-50 to-orange-50/60 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-white shadow-xs">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 5v14m-7-7h14"
                    />
                  </svg>
                </span>
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Tambah produk
                  </h2>
                  <p className="text-xs text-stone-500">
                    Data langsung tersimpan ke database Postgres.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="product-name"
                  className="block text-sm font-semibold text-stone-700"
                >
                  Nama produk
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Kebab Daging Spesial"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 transition placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="product-price"
                  className="block text-sm font-semibold text-stone-700"
                >
                  Harga (Rp)
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-stone-500">
                    Rp
                  </span>
                  <input
                    id="product-price"
                    type="number"
                    required
                    min={0}
                    step={500}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="18000"
                    className="w-full rounded-xl border border-stone-300 bg-stone-50/70 py-2.5 pr-3.5 pl-10 text-sm text-stone-900 transition placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="product-description"
                    className="block text-sm font-semibold text-stone-700"
                  >
                    Deskripsi
                  </label>
                  <span className="text-[11px] text-stone-400">
                    {description.length}/300
                  </span>
                </div>
                <textarea
                  id="product-description"
                  required
                  rows={3}
                  maxLength={300}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Keterangan singkat produk, misal isian daging, saus, atau tingkat pedas."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 transition placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/20"
                />
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  {successMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-stone-900 to-stone-800 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-amber-700 hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    Menyimpan...
                  </>
                ) : (
                  "Simpan produk"
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Daftar Produk */}
        <section className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-stone-100 bg-stone-50/60 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold text-stone-900">
                  Daftar produk
                </h2>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                  {products.length} produk
                </span>
              </div>

              <div className="relative w-full sm:w-56">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu kebab..."
                  className="w-full rounded-xl border border-stone-200 bg-white py-1.5 pr-3 pl-8 text-xs text-stone-800 placeholder:text-stone-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div className="p-4 sm:p-6">
              {products.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/50 py-12 text-center">
                  <p className="text-sm font-medium text-stone-600">
                    Belum ada produk di database.
                  </p>
                  <p className="mt-1 text-xs text-stone-400">
                    Tambahkan menu kebab pertama melalui formulir di samping.
                  </p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-10 text-center text-sm text-stone-500">
                  Tidak ada menu yang cocok dengan kata kunci &ldquo;{searchQuery}
                  &rdquo;.
                </div>
              ) : (
                <ul className="space-y-3">
                  {filteredProducts.map((product, index) => (
                    <li
                      key={product.id}
                      className="group flex flex-col justify-between gap-3 rounded-xl border border-stone-200/80 bg-stone-50/40 p-4 transition hover:border-amber-300 hover:bg-amber-50/30 hover:shadow-xs sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-xs font-bold text-white shadow-xs">
                          #{index + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-stone-900">
                            {product.name}
                          </h3>
                          <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                            {product.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-stone-200/60 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                        <span className="rounded-lg bg-amber-100/90 px-3 py-1 text-sm font-extrabold text-amber-900">
                          {formatRupiah(product.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id, product.name)}
                          disabled={deletingId === product.id}
                          aria-label={`Hapus ${product.name}`}
                          className="cursor-pointer rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                        >
                          {deletingId === product.id ? "..." : "Hapus"}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
