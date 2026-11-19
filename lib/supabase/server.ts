import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { settings, cookieOptions } from "./config";
import type { Database } from "./database";

export async function sessionClient(mode: "read" | "write") {
  const jar = await cookies();
  const { url, key } = settings();
  return createServerClient<Database>(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (entries) => {
        // The proxy persists refreshed cookies before a Server Component reads them.
        if (mode === "write") {
          for (const { name, value, options } of entries) jar.set(name, value, options);
        }
      },
    },
  });
}

// A recovery code authorizes one password update without replacing the browser session.
export function recoveryClient() {
  const { url, key } = settings();
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
