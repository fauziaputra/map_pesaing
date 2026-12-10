import { NextResponse, type NextRequest } from "next/server";

export const FETCH_METADATA_VARY =
  "Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site";

export interface FetchMetadataResult {
  allowed: boolean;
  vary: string;
}

export function validateFetchMetadata(
  request: NextRequest,
): FetchMetadataResult {
  const site = request.headers.get("sec-fetch-site");
  const mode = request.headers.get("sec-fetch-mode");
  const dest = request.headers.get("sec-fetch-dest");

  // Fallback untuk browser lama yang belum mengirim header Sec-Fetch-*
  if (!site) {
    return { allowed: true, vary: FETCH_METADATA_VARY };
  }

  // Hanya izinkan same-origin dan navigasi langsung (none); tolak same-site
  // bila subdomain lain tidak dikontrol penuh.
  if (site === "same-origin" || site === "none") {
    return { allowed: true, vary: FETCH_METADATA_VARY };
  }

  // Izinkan klik tautan navigasi GET standar lintas situs non-embed
  if (
    site === "cross-site" &&
    mode === "navigate" &&
    request.method === "GET" &&
    dest !== "object" &&
    dest !== "embed"
  ) {
    return { allowed: true, vary: FETCH_METADATA_VARY };
  }

  return { allowed: false, vary: FETCH_METADATA_VARY };
}

export function createFetchMetadataForbiddenResponse(): NextResponse {
  return NextResponse.json(
    { error: "Forbidden" },
    {
      status: 403,
      headers: {
        Vary: FETCH_METADATA_VARY,
        "Cache-Control": "no-store",
      },
    },
  );
}
