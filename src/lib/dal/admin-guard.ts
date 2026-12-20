import "server-only";
import { getCurrentUserWithProfile, type AuthContext } from "@/lib/dal/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/types/database";

export type AdminActionErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "LAST_ADMIN_PROTECTED"
  | "VALIDATION_ERROR"
  | "INTERNAL_ERROR";

export type AdminActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | {
      ok: false;
      code: AdminActionErrorCode;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };

export class AdminAuthorizationError extends Error {
  readonly code: "UNAUTHENTICATED" | "FORBIDDEN";

  constructor(code: "UNAUTHENTICATED" | "FORBIDDEN", message: string) {
    super(message);
    this.name = "AdminAuthorizationError";
    this.code = code;
  }
}

/**
 * WAJIB dipanggil di baris pertama setiap Server Action CRUD /admin & /admin/users.
 */
export async function requireAdminAction(): Promise<AuthContext> {
  const session = await getCurrentUserWithProfile();

  if (!session) {
    throw new AdminAuthorizationError(
      "UNAUTHENTICATED",
      "Sesi Anda telah berakhir. Silakan masuk kembali.",
    );
  }

  if (session.profile.role !== "admin") {
    throw new AdminAuthorizationError(
      "FORBIDDEN",
      "Akses ditolak. Aksi ini khusus akun Tim Markom Analytic (role admin).",
    );
  }

  return session;
}

/**
 * Mencegah penghapusan atau penurunan role jika target adalah satu-satunya Admin aktif.
 */
export async function assertAdminRemainsAfterChange(params: {
  actorUserId: string;
  targetUserId: string;
  operation: "delete" | "update_role";
  nextRole?: UserRole;
}): Promise<{ allowed: true } | { allowed: false; reason: string }> {
  const { actorUserId, targetUserId, operation, nextRole } = params;

  if (operation === "update_role" && nextRole === "admin") {
    return { allowed: true };
  }

  const adminClient = createAdminClient();

  const { data: targetProfile, error: targetError } = await adminClient
    .from("profiles")
    .select("id, role")
    .eq("id", targetUserId)
    .single();

  if (targetError) {
    if (targetError.code === "PGRST116") {
      return { allowed: true };
    }
    return {
      allowed: false,
      reason:
        "Gagal memverifikasi role pengguna target. Operasi dibatalkan demi keamanan.",
    };
  }

  if (!targetProfile || targetProfile.role !== "admin") {
    return { allowed: true };
  }

  const { count, error: countError } = await adminClient
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");

  if (countError || count === null) {
    return {
      allowed: false,
      reason:
        "Gagal memverifikasi jumlah admin aktif. Operasi dibatalkan demi keamanan.",
    };
  }

  if (count <= 1) {
    const isSelf = actorUserId === targetUserId;
    return {
      allowed: false,
      reason: isSelf
        ? "Anda tidak dapat menghapus atau menurunkan role akun Anda sendiri karena merupakan satu-satunya Admin aktif."
        : "Tidak dapat menghapus atau menurunkan role satu-satunya Admin aktif di sistem.",
    };
  }

  return { allowed: true };
}
