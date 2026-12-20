import { NextResponse, type NextRequest } from "next/server";
import {
  createFetchMetadataForbiddenResponse,
  FETCH_METADATA_VARY,
  validateFetchMetadata,
} from "@/lib/security/fetch-metadata";
import { getSessionTimeoutConfig } from "@/lib/security/session-timeout";

export async function POST(request: NextRequest) {
  const fetchCheck = validateFetchMetadata(request);
  if (!fetchCheck.allowed) {
    return createFetchMetadataForbiddenResponse();
  }

  // Autentikasi & refresh lastActivity pada mp_session_meta sudah dijalankan oleh src/proxy.ts.
  // Jika sesi invalid/expired, src/proxy.ts sudah mengembalikan 401 sebelum masuk ke sini.
  const { idleTimeoutSec, maxSessionAgeSec } = getSessionTimeoutConfig();

  return NextResponse.json(
    { ok: true, idleTimeoutSec, maxSessionAgeSec },
    {
      status: 200,
      headers: {
        Vary: FETCH_METADATA_VARY,
        "Cache-Control": "no-store",
      },
    },
  );
}
