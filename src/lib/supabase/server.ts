import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { capSupabaseCookieMaxAge } from "@/lib/security/session-timeout";
import type { Database } from "@/types/database";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              const boundedLifetime = capSupabaseCookieMaxAge(value, options);
              cookieStore.set(name, value, {
                ...options,
                ...boundedLifetime,
                httpOnly: options?.httpOnly ?? true,
                sameSite: options?.sameSite ?? "lax",
                secure:
                  process.env.NODE_ENV === "production"
                    ? true
                    : options?.secure,
                path: options?.path ?? "/",
              });
            });
          } catch {
            // Aman diabaikan jika dipanggil dari Server Component read-only;
            // refresh cookie sesi ditangani oleh src/proxy.ts.
          }
        },
      },
    },
  );
}
