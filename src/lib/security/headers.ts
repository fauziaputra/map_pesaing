import type { NextResponse } from "next/server";

export interface SecurityHeaderOptions {
  nonce: string;
  origin: string;
  isDev: boolean;
  isHttps?: boolean;
}

export function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function buildCspHeader(nonce: string, isDev: boolean): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'report-sample'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.basemaps.cartocdn.com https://*.tile.openstreetmap.org",
    "font-src 'self'",
    `connect-src 'self' https://*.supabase.co${isDev ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "report-to csp-endpoint",
  ];

  return directives.join("; ");
}

/**
 * Audit Issue #7 (Kondisi B):
 * Pertahankan `require-trusted-types-for 'script'` pada header Report-Only
 * (jangan dipromosikan ke enforced CSP dan jangan buat pass-through default policy)
 * karena runtime audit di `/` masih mendeteksi:
 * 1. 4 sink internal `Element.innerHTML` (TrustedHTML) pada Leaflet 1.9.4
 *    (deteksi SVG, kontrol Zoom, Attribution, dan tombol tutup Pop-up).
 * 2. 1 sink `TrustedScriptURL` pada dynamic chunk loader Turbopack (`next/dynamic`).
 * Evaluasi ulang promosi setelah migrasi ke Leaflet v2 stabil / mitigasi sanitizer ketat
 * serta setelah Recharts & fitur Admin selesai terpasang di staging.
 */
export function buildTrustedTypesReportOnlyHeader(): string {
  return "require-trusted-types-for 'script'; report-to csp-endpoint";
}

export function applySecurityHeaders(
  response: NextResponse,
  { nonce, origin, isDev, isHttps = false }: SecurityHeaderOptions,
): NextResponse {
  const cspHeader = buildCspHeader(nonce, isDev);
  const trustedTypesReportOnly = buildTrustedTypesReportOnlyHeader();

  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set(
    "Content-Security-Policy-Report-Only",
    trustedTypesReportOnly,
  );
  response.headers.set(
    "Reporting-Endpoints",
    `csp-endpoint="${origin}/api/csp-report"`,
  );
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Cross-Origin-Opener-Policy",
    "same-origin-allow-popups",
  );
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), geolocation=(), microphone=()",
  );

  if (!isDev && isHttps) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=300; includeSubDomains",
    );
  }

  return response;
}
