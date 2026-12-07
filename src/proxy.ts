import { NextResponse } from "next/server";

export function proxy() {
  // TODO(Fase 1): Validasi sesi Supabase (@supabase/ssr), generate nonce CSP per-request,
  // dan tambahkan companion security headers sesuai PRD 4.4.
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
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
