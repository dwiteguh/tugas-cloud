import { NextResponse } from "next/server";
import { createProduct, listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await listProducts();
    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat data produk.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      price?: unknown;
      description?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const rawPrice =
      typeof body.price === "number" ? body.price : Number(body.price);

    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: "Nama produk wajib diisi (maksimal 120 karakter)." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(rawPrice) || rawPrice < 0 || !Number.isInteger(rawPrice)) {
      return NextResponse.json(
        { error: "Harga harus berupa bilangan bulat non-negatif." },
        { status: 400 }
      );
    }

    if (!description || description.length > 300) {
      return NextResponse.json(
        { error: "Deskripsi produk wajib diisi (maksimal 300 karakter)." },
        { status: 400 }
      );
    }

    const product = await createProduct({
      name,
      price: rawPrice,
      description,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan produk.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
