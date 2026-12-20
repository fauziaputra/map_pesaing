"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  getSessionMetaCookieOptions,
  SESSION_META_COOKIE_NAME,
  signSessionMeta,
} from "@/lib/security/session-timeout";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, sanitizeNextPath } from "@/lib/validations/auth";

export type LoginActionState = {
  error?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
} | null;

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");

  const parsed = loginSchema.safeParse({
    email: typeof rawEmail === "string" ? rawEmail : "",
    password: typeof rawPassword === "string" ? rawPassword : "",
  });

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error);
    return {
      fieldErrors: {
        email: flattened.fieldErrors.email,
        password: flattened.fieldErrors.password,
      },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user || !data.session) {
    return {
      error: "Email atau kata sandi tidak sesuai. Silakan periksa kembali.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      error:
        "Akun Anda belum terdaftar di sistem internal. Hubungi Tim Markom Analytic UBSI Surakarta.",
    };
  }

  const { data: claimsData } = await supabase.auth.getClaims(
    data.session.access_token,
  );
  const sessionId = claimsData?.claims?.session_id;
  if (!sessionId) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      error: "Gagal menginisialisasi sesi login. Silakan coba lagi.",
    };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const signedMeta = await signSessionMeta({
    sessionId,
    startedAt: nowSec,
    lastActivity: nowSec,
  });

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_META_COOKIE_NAME,
    signedMeta,
    getSessionMetaCookieOptions(),
  );

  const target = sanitizeNextPath(formData.get("next"));
  redirect(target);
}
