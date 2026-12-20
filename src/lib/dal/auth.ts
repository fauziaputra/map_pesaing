import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import {
  evaluateSessionMeta,
  SESSION_META_COOKIE_NAME,
} from "@/lib/security/session-timeout";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export interface AuthContext {
  user: User;
  profile: Tables<"profiles">;
  sessionMeta: {
    startedAt: number;
    lastActivity: number;
  };
}

export const getCurrentUserWithProfile = cache(
  async (): Promise<AuthContext | null> => {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return null;
    }

    const { data: claimsData } = await supabase.auth.getClaims();
    const sessionId = claimsData?.claims?.session_id;
    if (!sessionId) {
      return null;
    }

    const cookieStore = await cookies();
    const rawMeta = cookieStore.get(SESSION_META_COOKIE_NAME)?.value;
    const evaluation = await evaluateSessionMeta(rawMeta, sessionId);
    if (!evaluation.valid) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return null;
    }

    return {
      user,
      profile,
      sessionMeta: {
        startedAt: evaluation.meta.startedAt,
        lastActivity: evaluation.meta.lastActivity,
      },
    };
  },
);

export async function requireSession(): Promise<AuthContext> {
  const session = await getCurrentUserWithProfile();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireAdmin(): Promise<AuthContext> {
  const session = await requireSession();
  if (session.profile.role !== "admin") {
    redirect("/?notice=admin_only");
  }
  return session;
}
