import type { Metadata } from "next";
import { Compass, Lock } from "lucide-react";
import { LoginForm } from "@/app/(auth)/login/_components/login-form";
import { sanitizeNextPath } from "@/lib/validations/auth";

export const metadata: Metadata = {
  title: "Masuk",
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = sanitizeNextPath(rawNext);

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
