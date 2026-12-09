import { NextResponse } from "next/server";
import { deleteProduct } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { error: "ID produk tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteProduct(numericId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus produk.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
