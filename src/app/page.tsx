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
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Header UMKM */}
      <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 p-6 text-white shadow-lg sm:p-8">
        {/* Dekorasi Cahaya Latar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-amber-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-10 h-44 w-44 rounded-full bg-orange-600/20 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            {/* Ikon Brand Kebab */}
            <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-300 shadow-inner sm:flex">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-8 w-8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v2m0 14v2M7 8l10-2-1.5 10.5a3.5 3.5 0 0 1-7 0L7 8Z"
                />
                <path
                  strokeLinecap="round"
                  d="M8.5 11.5c2 1 5 1 7 0M9 14.5c1.8.8 4.2.8 6 0"
                />
              </svg>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-0.5 text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                  Katalog Produk UMKM
                </span>
                <span className="inline-block rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-stone-200">
                  100% Daging Panggang Segar
                </span>
              </div>

              <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Kebab Bang Akbar
              </h1>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-stone-300">
                Kebab panggang segar, roti tortila hangat, keju lumer, dan camilan rumahan khas Pamulang yang dibuat sesuai pesanan.
              </p>
            </div>
          </div>

          {/* Status Database & Endpoint Health */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur ${
                dbError
                  ? "border-red-400/40 bg-red-500/20 text-red-100"
                  : "border-emerald-400/40 bg-emerald-500/20 text-emerald-100"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  dbError
                    ? "bg-red-400"
                    : "animate-pulse bg-emerald-400"
                }`}
              />
              {dbError ? "DB Terputus" : "Postgres Terhubung"}
            </span>

            <Link
              href="/health"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:border-amber-300/60 hover:bg-amber-400/20"
            >
              <span>Cek /health</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <CatalogClient initialProducts={initialProducts} initialError={dbError} />
      </main>

      {/* Footer Wajib: Nama & NIM */}
      <footer className="mt-12 flex flex-col justify-between gap-2 rounded-2xl border border-stone-200/80 bg-white/80 px-6 py-4 text-xs text-stone-600 shadow-xs sm:flex-row sm:items-center">
        <p>
          Dibuat oleh{" "}
          <span className="font-bold text-stone-900">
            Moch Dwi Teguh Akbar Rusdianto
          </span>
          , NIM <span className="font-bold text-stone-900">241011700428</span>
        </p>
        <p className="font-medium text-stone-500">
          Tugas Cloud Computing &bull; Di-deploy di PaaS Vercel
        </p>
      </footer>
    </div>
  );
}
