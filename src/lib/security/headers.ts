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
