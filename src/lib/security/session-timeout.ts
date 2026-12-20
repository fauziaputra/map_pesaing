export const SESSION_META_COOKIE_NAME = "mp_session_meta";
export const DEFAULT_IDLE_TIMEOUT_SEC = 60 * 60; // 3600 detik (60 menit)
export const DEFAULT_MAX_SESSION_AGE_SEC = 24 * 60 * 60; // 86400 detik (24 jam)
export const ACTIVITY_REFRESH_THROTTLE_SEC = 60; // Tulis ulang cookie maksimal 1x per 60 detik

const SESSION_COOKIE_VERSION = "v1";
const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{8,128}$/;
const MAX_CLOCK_SKEW_SEC = 60;

export type SessionExpiredReason = "idle" | "max_age" | "session_expired";

export interface SessionMetaPayload {
  sessionId: string;
  startedAt: number; // Unix timestamp dalam detik (integer)
  lastActivity: number; // Unix timestamp dalam detik (integer)
}

export interface SessionTimeoutConfig {
  idleTimeoutSec: number;
  maxSessionAgeSec: number;
}

export type SessionEvaluationResult =
  | { valid: true; meta: SessionMetaPayload }
  | { valid: false; reason: SessionExpiredReason };

export interface CookieLifetimeOptions {
  maxAge?: number;
  expires?: Date | number;
}

function parsePositiveSeconds(raw: string | undefined, fallback: number): number {
  if (!raw) {
    return fallback;
  }
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isSafeInteger(parsed) || parsed < 10) {
    return fallback;
  }
  return parsed;
}

export function getSessionTimeoutConfig(): SessionTimeoutConfig {
  const idleTimeoutSec = parsePositiveSeconds(
    process.env.SESSION_IDLE_TIMEOUT_SECONDS,
    DEFAULT_IDLE_TIMEOUT_SEC,
  );
  const rawMaxSessionAgeSec = parsePositiveSeconds(
    process.env.SESSION_MAX_AGE_SECONDS,
    DEFAULT_MAX_SESSION_AGE_SEC,
  );
  const maxSessionAgeSec = Math.max(rawMaxSessionAgeSec, idleTimeoutSec);

  return { idleTimeoutSec, maxSessionAgeSec };
}

function getSigningSecret(): string {
  const secret = process.env.SESSION_COOKIE_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_COOKIE_SECRET belum dikonfigurasi (minimal 32 karakter).",
    );
  }
  return secret;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array<ArrayBuffer> | null {
  if (!input || !/^[A-Za-z0-9_-]+$/.test(input)) {
    return null;
  }
  const padded = input + "=".repeat((4 - (input.length % 4)) % 4);
  const base64 = padded.replace(/-/g, "+").replace(/_/g, "/");
  try {
    const binary = atob(base64);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function serializePayload(payload: SessionMetaPayload): string {
  return `${SESSION_COOKIE_VERSION}.${payload.sessionId}.${payload.startedAt}.${payload.lastActivity}`;
}

export async function signSessionMeta(
  payload: SessionMetaPayload,
): Promise<string> {
  if (!SESSION_ID_REGEX.test(payload.sessionId)) {
    throw new Error("Format sessionId tidak valid.");
  }
  const startedAt = Math.floor(payload.startedAt);
  const lastActivity = Math.floor(payload.lastActivity);
  if (
    !Number.isSafeInteger(startedAt) ||
    startedAt <= 0 ||
    !Number.isSafeInteger(lastActivity) ||
    lastActivity <= 0
  ) {
    throw new Error("Timestamp metadata sesi tidak valid.");
  }

  const data = serializePayload({
    sessionId: payload.sessionId,
    startedAt,
    lastActivity,
  });
  const key = await importHmacKey(getSigningSecret());
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(data),
  );
  const signature = toBase64Url(new Uint8Array(sigBuffer));

  return `${data}.${signature}`;
}

function parseStrictPositiveInt(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const value = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(value) || value <= 0) {
    return null;
  }
  return value;
}

export async function verifySessionMeta(
  rawCookie: string | undefined,
): Promise<SessionMetaPayload | null> {
  if (!rawCookie) {
    return null;
  }

  const parts = rawCookie.split(".");
  if (parts.length !== 5) {
    return null;
  }

  const [version, sessionId, startedAtRaw, lastActivityRaw, sigRaw] = parts;
  if (version !== SESSION_COOKIE_VERSION || !SESSION_ID_REGEX.test(sessionId)) {
    return null;
  }

  const startedAt = parseStrictPositiveInt(startedAtRaw);
  const lastActivity = parseStrictPositiveInt(lastActivityRaw);
  if (startedAt === null || lastActivity === null) {
    return null;
  }

  const sigBytes = fromBase64Url(sigRaw);
  if (!sigBytes) {
    return null;
  }

  const data = `${version}.${sessionId}.${startedAtRaw}.${lastActivityRaw}`;
  const key = await importHmacKey(getSigningSecret());
  const isValid = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes,
    new TextEncoder().encode(data),
  );

  if (!isValid) {
    return null;
  }

  return { sessionId, startedAt, lastActivity };
}

export async function evaluateSessionMeta(
  rawCookie: string | undefined,
  expectedSessionId: string,
  nowSec?: number,
): Promise<SessionEvaluationResult> {
  const now = nowSec ?? Math.floor(Date.now() / 1000);
  const meta = await verifySessionMeta(rawCookie);

  if (!meta) {
    return { valid: false, reason: "session_expired" };
  }

  if (meta.sessionId !== expectedSessionId) {
    return { valid: false, reason: "session_expired" };
  }

  if (
    meta.startedAt > now + MAX_CLOCK_SKEW_SEC ||
    meta.lastActivity > now + MAX_CLOCK_SKEW_SEC
  ) {
    return { valid: false, reason: "session_expired" };
  }

  const { idleTimeoutSec, maxSessionAgeSec } = getSessionTimeoutConfig();

  if (now - meta.startedAt >= maxSessionAgeSec) {
    return { valid: false, reason: "max_age" };
  }

  if (now - meta.lastActivity >= idleTimeoutSec) {
    return { valid: false, reason: "idle" };
  }

  return { valid: true, meta };
}

export function capSupabaseCookieMaxAge(
  value: string,
  options?: CookieLifetimeOptions,
): CookieLifetimeOptions {
  if (value === "" || options?.maxAge === 0) {
    return { maxAge: options?.maxAge, expires: options?.expires };
  }

  const { maxSessionAgeSec } = getSessionTimeoutConfig();
  const boundedMaxAge = Math.min(
    options?.maxAge ?? maxSessionAgeSec,
    maxSessionAgeSec,
  );

  return { maxAge: boundedMaxAge, expires: undefined };
}

export function getSessionMetaCookieOptions(maxAgeSec?: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSec ?? getSessionTimeoutConfig().maxSessionAgeSec,
  };
}

export function getExpiredSessionMetaCookieOptions() {
  return getSessionMetaCookieOptions(0);
}

export function sanitizeSessionExpiredReason(
  raw: unknown,
): SessionExpiredReason | null {
  if (raw === "idle" || raw === "max_age" || raw === "session_expired") {
    return raw;
  }
  return null;
}
