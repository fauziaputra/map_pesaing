import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  ACTIVITY_REFRESH_THROTTLE_SEC,
  capSupabaseCookieMaxAge,
  evaluateSessionMeta,
  getExpiredSessionMetaCookieOptions,
  getSessionMetaCookieOptions,
  SESSION_META_COOKIE_NAME,
  signSessionMeta,
  type SessionExpiredReason,
} from "@/lib/security/session-timeout";
import type { Database } from "@/types/database";

function isPrefetchRequest(request: NextRequest): boolean {
  const secPurpose = request.headers.get("sec-purpose") ?? "";
  return (
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("purpose") === "prefetch" ||
    secPurpose.includes("prefetch")
  );
}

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

          cookiesToSet.forEach(({ name, value, options }) => {
            const boundedLifetime = capSupabaseCookieMaxAge(value, options);
            supabaseResponse.cookies.set(name, value, {
              ...options,
              ...boundedLifetime,
              httpOnly: options?.httpOnly ?? true,
              sameSite: options?.sameSite ?? "lax",
              secure:
                process.env.NODE_ENV === "production" ? true : options?.secure,
              path: options?.path ?? "/",
            });
          });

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

  if (!claims) {
    if (request.cookies.has(SESSION_META_COOKIE_NAME)) {
      supabaseResponse.cookies.set(
        SESSION_META_COOKIE_NAME,
        "",
        getExpiredSessionMetaCookieOptions(),
      );
    }
    return {
      supabaseResponse,
      claims: null,
      sessionExpiredReason: null as SessionExpiredReason | null,
    };
  }

  // Biarkan route logout mencabut sesi & mengirim Clear-Site-Data
  if (request.nextUrl.pathname === "/api/auth/logout") {
    return {
      supabaseResponse,
      claims,
      sessionExpiredReason: null as SessionExpiredReason | null,
    };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const evaluation = await evaluateSessionMeta(
    request.cookies.get(SESSION_META_COOKIE_NAME)?.value,
    claims.session_id,
    nowSec,
  );

  if (!evaluation.valid) {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Tetap lanjutkan fail-closed meski pencabutan ke server Supabase gagal sementara
    }

    // WAJIB setelah signOut() karena callback setAll() menimpa supabaseResponse
    request.cookies.delete(SESSION_META_COOKIE_NAME);
    supabaseResponse.cookies.set(
      SESSION_META_COOKIE_NAME,
      "",
      getExpiredSessionMetaCookieOptions(),
    );

    return {
      supabaseResponse,
      claims: null,
      sessionExpiredReason: evaluation.reason,
    };
  }

  const isKeepAlive = request.nextUrl.pathname === "/api/auth/keep-alive";
  const shouldRefreshActivity =
    !isPrefetchRequest(request) &&
    (isKeepAlive ||
      nowSec - evaluation.meta.lastActivity >= ACTIVITY_REFRESH_THROTTLE_SEC);

  if (shouldRefreshActivity) {
    const refreshedCookie = await signSessionMeta({
      sessionId: evaluation.meta.sessionId,
      startedAt: evaluation.meta.startedAt,
      lastActivity: nowSec,
    });
    supabaseResponse.cookies.set(
      SESSION_META_COOKIE_NAME,
      refreshedCookie,
      getSessionMetaCookieOptions(),
    );
  }

  return {
    supabaseResponse,
    claims,
    sessionExpiredReason: null as SessionExpiredReason | null,
  };
}
