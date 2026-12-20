import { NextResponse, type NextRequest } from "next/server";
import {
  createFetchMetadataForbiddenResponse,
  FETCH_METADATA_VARY,
  validateFetchMetadata,
} from "@/lib/security/fetch-metadata";
import {
  applySecurityHeaders,
  buildCspHeader,
  generateNonce,
} from "@/lib/security/headers";
import { updateSession } from "@/lib/supabase/proxy";

function copyCookiesAndCacheHeaders(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });

  for (const headerName of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(headerName);
    if (value) {
      to.headers.set(headerName, value);
    }
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isDev = process.env.NODE_ENV === "development";
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const isHttps =
    request.nextUrl.protocol === "https:" || forwardedProto === "https";
  const origin = request.nextUrl.origin;

  const nonce = generateNonce();
  const cspHeader = buildCspHeader(nonce, isDev);
  const securityHeaderOptions = { nonce, origin, isDev, isHttps };

  const isApiRoute = pathname.startsWith("/api/");
  const isCspReportRoute = pathname === "/api/csp-report";

  // 1. Validasi Fetch Metadata untuk endpoint API (selain /api/csp-report) sebelum cek autentikasi
  if (isApiRoute && !isCspReportRoute) {
    const fetchCheck = validateFetchMetadata(request);
    if (!fetchCheck.allowed) {
      const forbiddenResponse = createFetchMetadataForbiddenResponse();
      return applySecurityHeaders(forbiddenResponse, securityHeaderOptions);
    }
  }

  // 2. Sisipkan x-nonce dan Content-Security-Policy pada requestHeaders agar Next.js
  // otomatis menempelkan nonce pada seluruh script framework.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  // 3. Refresh sesi Supabase & tegakkan session timeout sambil mempertahankan requestHeaders (x-nonce & CSP)
  const { supabaseResponse, claims, sessionExpiredReason } =
    await updateSession(request, requestHeaders);

  const isLogoutRoute = pathname === "/api/auth/logout";
  const isPublicRoute =
    pathname === "/login" || isCspReportRoute || isLogoutRoute;

  // 4. Penegakan Auth Guard untuk rute privat
  if (!claims && !isPublicRoute) {
    if (isApiRoute) {
      const unauthorizedBody = sessionExpiredReason
        ? {
            error: "Sesi Anda telah berakhir. Silakan masuk kembali.",
            code: "session_expired",
            reason: sessionExpiredReason,
          }
        : { error: "Unauthorized" };
      const unauthorizedResponse = NextResponse.json(unauthorizedBody, {
        status: 401,
        headers: {
          Vary: FETCH_METADATA_VARY,
          "Cache-Control": "no-store",
        },
      });
      copyCookiesAndCacheHeaders(supabaseResponse, unauthorizedResponse);
      return applySecurityHeaders(unauthorizedResponse, securityHeaderOptions);
    }

    const nextTarget = `${pathname}${search}`;
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", nextTarget);
    if (sessionExpiredReason) {
      loginUrl.searchParams.set("reason", sessionExpiredReason);
    }

    const redirectResponse = NextResponse.redirect(loginUrl, { status: 302 });
    copyCookiesAndCacheHeaders(supabaseResponse, redirectResponse);
    return applySecurityHeaders(redirectResponse, securityHeaderOptions);
  }

  // 4b. Bila pengguna langsung membuka /login saat sesi lama baru kedaluwarsa,
  // teruskan reason agar banner status tampil (cookie sudah dihapus pada response ini).
  if (
    pathname === "/login" &&
    !claims &&
    sessionExpiredReason &&
    !request.nextUrl.searchParams.has("reason")
  ) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.searchParams.set("reason", sessionExpiredReason);

    const redirectResponse = NextResponse.redirect(loginUrl, { status: 302 });
    copyCookiesAndCacheHeaders(supabaseResponse, redirectResponse);
    return applySecurityHeaders(redirectResponse, securityHeaderOptions);
  }

  // 5. Pengguna yang sudah login tidak perlu kembali ke /login
  if (claims && pathname === "/login") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";

    const redirectResponse = NextResponse.redirect(homeUrl, { status: 302 });
    copyCookiesAndCacheHeaders(supabaseResponse, redirectResponse);
    return applySecurityHeaders(redirectResponse, securityHeaderOptions);
  }

  if (isApiRoute && !isCspReportRoute) {
    supabaseResponse.headers.set("Vary", FETCH_METADATA_VARY);
  }

  return applySecurityHeaders(supabaseResponse, securityHeaderOptions);
}

export const config = {
  matcher: [
    /*
     * Jalankan proxy pada semua rute kecuali aset statis dan file metadata:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, robots.txt
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt).*)",
  ],
};
