"use client";

import { useState, type FormEvent } from "react";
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
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const parsedPrice = Number(price);
    if (!name.trim() || !description.trim() || !Number.isInteger(parsedPrice) || parsedPrice < 0) {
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
      setSuccessMsg(`Produk "${data.product.name}" berhasil disimpan ke Postgres.`);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan."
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
      setSuccessMsg(`Produk "${productName}" telah dihapus.`);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Gagal menghapus produk."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Tambah Produk */}
      <section className="lg:col-span-5">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-stone-900">Tambah produk</h2>
          <p className="mt-1 text-xs text-stone-500">
            Data disimpan ke database Postgres.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="product-name"
                className="block text-sm font-medium text-stone-700"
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
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-medium text-stone-700"
              >
                Harga (Rp)
              </label>
              <input
                id="product-price"
                type="number"
                required
                min={0}
                step={500}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="18000"
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="product-description"
                className="block text-sm font-medium text-stone-700"
              >
                Deskripsi
              </label>
              <textarea
                id="product-description"
                required
                rows={3}
                maxLength={300}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Keterangan singkat produk, misal isi daging, saus, dan ukuran."
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600/20"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Menyimpan..." : "Simpan produk"}
            </button>
          </form>
        </div>
      </section>

      {/* Daftar Produk */}
      <section className="lg:col-span-7">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <h2 className="text-lg font-bold text-stone-900">Daftar produk</h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              {products.length} produk
            </span>
          </div>

          {products.length === 0 ? (
            <div className="py-12 text-center text-sm text-stone-500">
              Belum ada produk di database. Tambahkan menu pertama melalui formulir di samping.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100">
              {products.map((product) => (
                <li
                  key={product.id}
                  className="flex items-start justify-between gap-4 py-4 first:pt-2 last:pb-1"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-stone-900">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                      {product.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-bold text-amber-800">
                      {formatRupiah(product.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id, product.name)}
                      disabled={deletingId === product.id}
                      aria-label={`Hapus ${product.name}`}
                      className="cursor-pointer rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                    >
                      {deletingId === product.id ? "..." : "Hapus"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
