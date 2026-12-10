import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export interface AuthContext {
  user: User;
  profile: Tables<"profiles">;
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

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return null;
    }

    return { user, profile };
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
