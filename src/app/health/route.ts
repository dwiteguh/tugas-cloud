import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const health = await checkDatabaseHealth();

    return NextResponse.json(
      {
        status: "ok",
        app: "Kebab",
        author: "Moch Dwi Teguh Akbar Rusdianto",
        nim: "241011700428",
        database: health.connected ? "connected" : "disconnected",
        productCount: health.productCount,
        latencyMs: health.latencyMs,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Gagal terhubung ke database Postgres.";

    return NextResponse.json(
      {
        status: "error",
        app: "Kebab",
        author: "Moch Dwi Teguh Akbar Rusdianto",
        nim: "241011700428",
        database: "disconnected",
        error: message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
