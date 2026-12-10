import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .pipe(
      z.email("Masukkan alamat email yang valid (contoh: nama@ubsi.ac.id)."),
    ),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Sanitasi parameter `next` untuk mencegah Open Redirect.
 * Hanya mengizinkan path relatif internal yang diawali `/` tunggal dan bukan `/login`.
 */
export function sanitizeNextPath(raw: unknown): string {
  if (typeof raw !== "string") {
    return "/";
  }

  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/";
  }

  if (trimmed.includes("\\") || /[\r\n\t]/.test(trimmed)) {
    return "/";
  }

  if (
    trimmed === "/login" ||
    trimmed.startsWith("/login?") ||
    trimmed.startsWith("/login/")
  ) {
    return "/";
  }

  return trimmed;
}
