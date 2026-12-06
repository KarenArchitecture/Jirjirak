import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Read-only, server-to-server probe. Do not forward secrets or upstream errors.
export async function GET() {
  const base = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:8080";
  try {
    const response = await fetch(new URL("/api/health", base), {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("Upstream unavailable");
    const data = await response.json();
    if (data.status !== "Healthy" || data.database !== "Connected") {
      throw new Error("Upstream not healthy");
    }
    return NextResponse.json({ frontend: "Next.js", backend: "Healthy", database: "Connected" });
  } catch {
    return NextResponse.json({ frontend: "Next.js", backend: "Unavailable" }, { status: 503 });
  }
}
