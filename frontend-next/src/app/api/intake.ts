export async function forwardIntake(path: string, request?: Request) {
  const base = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:8080";
  try {
    const upstream = await fetch(new URL(path, base), {
      method: request ? "POST" : "GET",
      ...(request && {
        body: request.body,
        duplex: "half",
        headers: { "Content-Type": "application/json" },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
