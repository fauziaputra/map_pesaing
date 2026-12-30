import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, GitCompareArrows } from "lucide-react";
import { CompareShell } from "@/app/(dashboard)/compare/_components/compare-shell";
import { resolveCompareSelection } from "@/lib/compare/metrics";
import { getComparableCampuses } from "@/lib/dal/compare";
import { formatJakartaDateNow } from "@/lib/utils/temporal";

function pickSingleParam(
  value: string | string[] | undefined,
): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? null;
  return null;
}

export async function generateMetadata({
  searchParams,
}: PageProps<"/compare">): Promise<Metadata> {
  const [params, result] = await Promise.all([
    searchParams,
    getComparableCampuses(),
  ]);

  if (!result.ok || result.campuses.length < 2) {
    return {
      title: "Perbandingan Head-to-Head",
    };
  }

  const { campusA, campusB } = resolveCompareSelection(
    result.campuses,
    pickSingleParam(params.base),
    pickSingleParam(params.target),
  );

  if (campusA && campusB) {
    return {
      title: `${campusA.shortName} vs ${campusB.shortName} — Bandingkan Kampus`,
    };
  }

  return {
    title: "Perbandingan Head-to-Head",
  };
}

export default async function ComparePage({
  searchParams,
}: PageProps<"/compare">) {
  const [params, result, printedAtLabel] = await Promise.all([
    searchParams,
    getComparableCampuses(),
    formatJakartaDateNow(),
  ]);

  if (!result.ok) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 sm:p-8">
        <h1 id="main-heading" tabIndex={-1} className="visually-hidden">
          Perbandingan Kampus Head-to-Head
        </h1>
        <div
          role="alert"
          className="surface-card flex max-w-lg flex-col items-center gap-3 rounded-xl border border-[var(--color-danger)] bg-[var(--color-danger-tint)] p-6 text-center text-[var(--color-text)]"
        >
          <AlertTriangle
            className="h-8 w-8 shrink-0 text-[var(--color-danger)]"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[var(--color-text)]">
            Data perbandingan belum dapat dimuat
          </h2>
          <p className="text-sm text-[var(--color-text)]">
            {result.errorMessage}
          </p>
        </div>
      </main>
    );
  }

  if (result.campuses.length < 2) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 sm:p-8">
        <h1 id="main-heading" tabIndex={-1} className="visually-hidden">
          Perbandingan Kampus Head-to-Head
        </h1>
        <div className="surface-card flex max-w-lg flex-col items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center text-[var(--color-text)]">
          <GitCompareArrows
            className="h-8 w-8 shrink-0 text-[var(--color-brand)]"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[var(--color-text)]">
            Data kampus belum mencukupi
          </h2>
          <p className="text-sm text-[var(--color-muted)]">
            Minimal dibutuhkan 2 data kampus aktif untuk melakukan perbandingan
            head-to-head.
          </p>
          <Link
            href="/"
            className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-semibold text-[var(--color-brand-fg)] no-underline transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Peta Solo Raya</span>
          </Link>
        </div>
      </main>
    );
  }

  const { campusA, campusB, wasFallbackApplied } = resolveCompareSelection(
    result.campuses,
    pickSingleParam(params.base),
    pickSingleParam(params.target),
  );

  if (!campusA || !campusB) {
    return null;
  }

  return (
    <main className="flex flex-1 flex-col">
      <CompareShell
        campuses={result.campuses}
        initialBaseSlug={campusA.slug}
        initialTargetSlug={campusB.slug}
        wasFallbackApplied={wasFallbackApplied}
        printedAtLabel={printedAtLabel}
      />
    </main>
  );
}
