import { NextResponse } from "next/server";

export async function POST() {
  // TODO(Fase 1): Validasi Fetch Metadata (Sec-Fetch-Site/Mode/Dest),
  // hapus sesi Supabase SSR, dan kembalikan Clear-Site-Data sesuai PRD US-01 & 4.4.
  return NextResponse.json(
    { ok: false, message: "Logout endpoint belum diimplementasikan." },
    {
      status: 501,
      headers: {
        Vary: "Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site",
      },
    },
  );
}
