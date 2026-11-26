import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { settings, cookieOptions } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const { url, key } = settings();
  let response = NextResponse.next({ request });
  const client = createServerClient(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(entries, headers) {
        for (const { name, value } of entries) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of entries) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  await client.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/profile/:path*", "/dashboard/:path*", "/goals/:path*", "/resources/:path*", "/reflections/:path*", "/reviews/:path*"] };
