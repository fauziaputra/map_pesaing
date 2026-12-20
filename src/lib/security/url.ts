import { z } from "zod";

const ALLOWED_PROTOCOLS = new Set(["https:", "http:"]);

/**
 * Mengizinkan hanya protokol http: dan https:.
 * Menolak javascript:, data:, vbscript:, file:, protocol-relative (//), dan URL tidak valid.
 */
export function sanitizeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("//")) return null;

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  return sanitizeHttpUrl(raw) !== null;
}

export const safeRequiredHttpUrlSchema = z
  .string()
  .trim()
  .min(1, "URL wajib diisi.")
  .refine((val) => isSafeHttpUrl(val), {
    message: "URL harus diawali https:// atau http:// yang valid.",
  })
  .transform((val) => sanitizeHttpUrl(val)!);

export const safeOptionalHttpUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine((val) => !val || isSafeHttpUrl(val), {
    message: "URL harus diawali https:// atau http:// yang valid.",
  })
  .transform((val) => (val ? sanitizeHttpUrl(val) : null));
