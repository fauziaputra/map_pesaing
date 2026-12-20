import type { Metadata } from "next";
import { Clock, Compass, Lock } from "lucide-react";
import { LoginForm } from "@/app/(auth)/login/_components/login-form";
import {
  sanitizeSessionExpiredReason,
  type SessionExpiredReason,
} from "@/lib/security/session-timeout";
import { sanitizeNextPath } from "@/lib/validations/auth";

export const metadata: Metadata = {
  title: "Masuk",
};

const SESSION_EXPIRED_MESSAGES: Record<SessionExpiredReason, string> = {
  idle: "Sesi Anda telah berakhir otomatis karena tidak ada aktivitas selama 60 menit. Silakan masuk kembali.",
  max_age:
    "Masa berlaku sesi login Anda (24 jam) telah habis. Silakan masuk kembali untuk melanjutkan.",
  session_expired: "Sesi Anda telah berakhir. Silakan masuk kembali.",
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = sanitizeNextPath(rawNext);
  const rawReason = Array.isArray(params.reason)
    ? params.reason[0]
    : params.reason;
  const reason = sanitizeSessionExpiredReason(rawReason);
  const reasonMessage = reason ? SESSION_EXPIRED_MESSAGES[reason] : null;

  return (
    <main className="flex flex-1 flex-col items-center px-4 pt-8 pb-12 sm:pt-16">
      <div className="surface-card w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-brand-fg)",
              }}
            >
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-brand)]">
                UBSI Surakarta · Markom Analytic
              </span>
              <span className="text-sm font-medium text-[var(--color-muted)]">
                Competitor Intelligence Map
              </span>
            </div>
          </div>

          <h1
            id="main-heading"
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-[var(--color-text)]"
          >
            Masuk ke Dashboard
          </h1>
          <p className="text-sm text-[var(--color-muted)]">
            Gunakan akun internal untuk mengakses peta kompetitor dan analitik
            wilayah Solo Raya.
          </p>
        </div>

        {reasonMessage ? (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-[var(--color-border)] px-3.5 py-3 text-sm text-[var(--color-text)]"
            style={{ backgroundColor: "var(--color-brand-tint)" }}
          >
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand)]"
              aria-hidden="true"
            />
            <span>{reasonMessage}</span>
          </div>
        ) : null}

        <LoginForm nextPath={nextPath} />

        <div className="mt-6 flex items-start gap-2 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-muted)]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <p>
            Akses internal terbatas. Pengelolaan akun hanya dilakukan oleh Tim
            Markom Analytic UBSI Surakarta.
          </p>
        </div>
      </div>
    </main>
  );
}
