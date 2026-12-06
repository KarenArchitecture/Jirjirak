import {NextResponse} from "next/server";

export const dynamic = "force-dynamic";

// Local development handoff only. No admin API, credentials or session proxy.
export function GET() {
  const value = process.env.NEXT_ADMIN_PREVIEW_URL;
  if (value) {
    try {
      const target = new URL(value);
      if (["http:", "https:"].includes(target.protocol) &&
          ["127.0.0.1", "localhost"].includes(target.hostname) &&
          target.pathname === "/admin" && !target.username && !target.password &&
          !target.search && !target.hash) {
        return NextResponse.redirect(target, {status: 307, headers: {"Cache-Control": "no-store"}});
      }
    } catch { /* Invalid configuration fails closed. */ }
  }
  return new NextResponse("Not found", {status: 404, headers: {"Cache-Control": "no-store"}});
}
