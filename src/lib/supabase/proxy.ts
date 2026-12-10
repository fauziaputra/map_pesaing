import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

export async function updateSession(
  request: NextRequest,
  requestHeaders: Headers,
) {
  let supabaseResponse = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          // Salin ulang cookie header terbaru ke requestHeaders agar x-nonce & CSP tetap terjaga
          const refreshedRequestHeaders = new Headers(requestHeaders);
          const cookieHeader = request.headers.get("cookie");
          if (cookieHeader) {
            refreshedRequestHeaders.set("cookie", cookieHeader);
          }

          supabaseResponse = NextResponse.next({
            request: { headers: refreshedRequestHeaders },
          });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, {
              ...options,
              httpOnly: options?.httpOnly ?? true,
              sameSite: options?.sameSite ?? "lax",
              secure:
                process.env.NODE_ENV === "production" ? true : options?.secure,
              path: options?.path ?? "/",
            }),
          );

          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  // WAJIB: Jangan menaruh logika lain di antara createServerClient dan getClaims().
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;

  return { supabaseResponse, claims };
}
