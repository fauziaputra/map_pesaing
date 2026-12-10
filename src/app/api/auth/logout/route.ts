import { NextResponse, type NextRequest } from "next/server";
import {
  createFetchMetadataForbiddenResponse,
  FETCH_METADATA_VARY,
  validateFetchMetadata,
} from "@/lib/security/fetch-metadata";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const fetchCheck = validateFetchMetadata(request);
  if (!fetchCheck.allowed) {
    return createFetchMetadataForbiddenResponse();
  }

  const supabase = await createClient();
  await supabase.auth.signOut();

  return NextResponse.json(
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
}
