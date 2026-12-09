import Link from "next/link";
import CatalogClient from "@/components/CatalogClient";
import { listProducts, type Product } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialProducts: Product[] = [];
  let dbError: string | null = null;

  try {
    initialProducts = await listProducts();
  } catch (error) {
    dbError =
      error instanceof Error
        ? error.message
        : "Tidak dapat terhubung ke database Postgres.";
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      {/* Header UMKM */}
      <header className="mb-8 flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold tracking-widest text-amber-900 uppercase">
            Katalog Produk UMKM
          </span>
          <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Kebab
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Kebab panggang segar, roti tortila hangat, dan camilan rumahan khas Pamulang.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              dbError
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                dbError ? "bg-red-500" : "bg-emerald-500"
              }`}
            />
            {dbError ? "DB Terputus" : "Postgres Terhubung"}
          </span>

          <Link
            href="/health"
            className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50"
          >
            /health
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <CatalogClient initialProducts={initialProducts} initialError={dbError} />
      </main>

      {/* Footer Wajib: Nama & NIM */}
      <footer className="mt-12 flex flex-col justify-between gap-2 border-t border-stone-200 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center">
        <p>
          Dibuat oleh{" "}
          <span className="font-semibold text-stone-700">
            Moch Dwi Teguh Akbar Rusdianto
          </span>
          , NIM{" "}
          <span className="font-semibold text-stone-700">241011700428</span>
        </p>
      </footer>
    </div>
  );
}
