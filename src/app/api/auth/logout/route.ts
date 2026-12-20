import { NextResponse, type NextRequest } from "next/server";
import {
  createFetchMetadataForbiddenResponse,
  FETCH_METADATA_VARY,
  validateFetchMetadata,
} from "@/lib/security/fetch-metadata";
import {
  getExpiredSessionMetaCookieOptions,
  SESSION_META_COOKIE_NAME,
} from "@/lib/security/session-timeout";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const fetchCheck = validateFetchMetadata(request);
  if (!fetchCheck.allowed) {
    return createFetchMetadataForbiddenResponse();
  }

  try {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    // Tetap lanjutkan pembersihan cookie & Clear-Site-Data meski sesi sudah kedaluwarsa/offline
  }

  const response = NextResponse.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Clear-Site-Data": '"cookies", "storage", "cache"',
        Vary: FETCH_METADATA_VARY,
        "Cache-Control": "no-store",
      },
    },
  );

  response.cookies.set(
    SESSION_META_COOKIE_NAME,
    "",
    getExpiredSessionMetaCookieOptions(),
  );

  return response;
}
