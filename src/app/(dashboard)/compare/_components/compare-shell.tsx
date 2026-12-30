"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Info, X } from "lucide-react";
import { CompareChartsLoader } from "@/app/(dashboard)/compare/_components/compare-charts-loader";
import { CompareIdentityCards } from "@/app/(dashboard)/compare/_components/compare-identity-cards";
import { CompareMetricsTable } from "@/app/(dashboard)/compare/_components/compare-metrics-table";
import { CompareProgramsTable } from "@/app/(dashboard)/compare/_components/compare-programs-table";
import { CompareSelectorBar } from "@/app/(dashboard)/compare/_components/compare-selector-bar";
import { PrintReportButton } from "@/components/ui/print-report-button";
import { PrintReportHeader } from "@/components/ui/print-report-header";
import type { CompareCampusItem } from "@/lib/compare/metrics";

export interface CompareShellProps {
  campuses: CompareCampusItem[];
  initialBaseSlug: string;
  initialTargetSlug: string;
  wasFallbackApplied: boolean;
  printedAtLabel: string;
}

export function CompareShell({
  campuses,
  initialBaseSlug,
  initialTargetSlug,
  wasFallbackApplied,
  printedAtLabel,
}: CompareShellProps) {
  const router = useRouter();

  const [baseSlug, setBaseSlug] = useState(initialBaseSlug);
  const [targetSlug, setTargetSlug] = useState(initialTargetSlug);
  const [prevInitial, setPrevInitial] = useState({
    base: initialBaseSlug,
    target: initialTargetSlug,
  });
  const [dismissedFallbackNotice, setDismissedFallbackNotice] = useState(false);

  // Sinkronkan state bila props URL berubah (mis. navigasi back/forward browser)
  if (
    prevInitial.base !== initialBaseSlug ||
    prevInitial.target !== initialTargetSlug
  ) {
    setPrevInitial({ base: initialBaseSlug, target: initialTargetSlug });
    setBaseSlug(initialBaseSlug);
    setTargetSlug(initialTargetSlug);
  }

  const benchmarkCampus = useMemo(
    () => campuses.find((campus) => campus.isBenchmark) ?? campuses[0],
    [campuses],
  );

  const campusA = useMemo(
    () =>
      campuses.find((campus) => campus.slug === baseSlug) ?? benchmarkCampus,
    [benchmarkCampus, baseSlug, campuses],
  );

  const campusB = useMemo(
    () =>
      campuses.find(
        (campus) => campus.slug === targetSlug && campus.id !== campusA.id,
      ) ??
      campuses.find((campus) => campus.id !== campusA.id) ??
      campusA,
    [campusA, campuses, targetSlug],
  );

  const syncUrl = useCallback(
    (nextBase: string, nextTarget: string) => {
      router.replace(
        `/compare?base=${encodeURIComponent(nextBase)}&target=${encodeURIComponent(nextTarget)}`,
        { scroll: false },
      );
    },
    [router],
  );

  const handleChangeCampusA = useCallback(
    (nextSlug: string) => {
      if (nextSlug === campusB.slug) {
        return;
      }
      setBaseSlug(nextSlug);
      setDismissedFallbackNotice(true);
      syncUrl(nextSlug, campusB.slug);
    },
    [campusB.slug, syncUrl],
  );

  const handleChangeCampusB = useCallback(
    (nextSlug: string) => {
      if (nextSlug === campusA.slug) {
        return;
      }
      setTargetSlug(nextSlug);
      setDismissedFallbackNotice(true);
      syncUrl(campusA.slug, nextSlug);
    },
    [campusA.slug, syncUrl],
  );

  const handleSwap = useCallback(() => {
    const nextBase = campusB.slug;
    const nextTarget = campusA.slug;
    setBaseSlug(nextBase);
    setTargetSlug(nextTarget);
    setDismissedFallbackNotice(true);
    syncUrl(nextBase, nextTarget);
  }, [campusA.slug, campusB.slug, syncUrl]);

  const handleResetBenchmark = useCallback(() => {
    if (!benchmarkCampus) return;
    const nextBase = benchmarkCampus.slug;
    const nextTarget =
      campusB.slug === nextBase ? campusA.slug : campusB.slug;
    setBaseSlug(nextBase);
    setTargetSlug(nextTarget);
    setDismissedFallbackNotice(true);
    syncUrl(nextBase, nextTarget);
  }, [benchmarkCampus, campusA.slug, campusB.slug, syncUrl]);

  const showResetBenchmark = Boolean(
    benchmarkCampus && campusA.id !== benchmarkCampus.id,
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 print:px-0 print:py-0">
      <div aria-live="polite" className="visually-hidden">
        Menampilkan perbandingan {campusA.name} dengan {campusB.name}
      </div>

      <PrintReportHeader
        reportTitle="Laporan Perbandingan Kampus Head-to-Head"
        reportSubtitle={`${campusA.name} vs ${campusB.name}`}
        printedAtLabel={printedAtLabel}
      />

      <header className="no-print flex flex-col gap-1.5">
        <h1
          id="main-heading"
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-[var(--color-text)]"
        >
          Perbandingan Kampus Head-to-Head
        </h1>
        <p className="no-print text-sm text-[var(--color-muted)]">
          Bandingkan performa mahasiswa, akreditasi, prodi irisan, dan traksi
          media sosial antar kampus Solo Raya secara berdampingan.
        </p>
      </header>

      {wasFallbackApplied && !dismissedFallbackNotice ? (
        <div
          role="status"
          className="notice-banner no-print flex items-center justify-between gap-3 rounded-lg border border-[var(--color-brand)] bg-[var(--color-brand-tint)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-text)]"
        >
          <span className="inline-flex items-center gap-2">
            <Info
              className="h-4 w-4 shrink-0 text-[var(--color-brand)]"
              aria-hidden="true"
            />
            <span>
              Parameter kampus pada URL disesuaikan otomatis ke pasangan kampus
              yang valid.
            </span>
          </span>
          <button
            type="button"
            onClick={() => setDismissedFallbackNotice(true)}
            aria-label="Tutup pemberitahuan penyesuaian URL"
            className="inline-flex items-center justify-center rounded-md p-1 text-[var(--color-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <CompareSelectorBar
        campuses={campuses}
        campusA={campusA}
        campusB={campusB}
        onChangeCampusA={handleChangeCampusA}
        onChangeCampusB={handleChangeCampusB}
        onSwap={handleSwap}
        onResetBenchmark={handleResetBenchmark}
        showResetBenchmark={showResetBenchmark}
        actionsSlot={<PrintReportButton />}
      />

      <CompareIdentityCards campusA={campusA} campusB={campusB} />

      <section
        aria-labelledby="compare-charts-heading"
        className="flex flex-col gap-3"
      >
        <h2
          id="compare-charts-heading"
          className="text-lg font-semibold text-[var(--color-text)]"
        >
          Visualisasi Perbandingan Media Sosial
        </h2>
        <CompareChartsLoader campusA={campusA} campusB={campusB} />
      </section>

      <section
        aria-labelledby="compare-metrics-heading"
        className="flex flex-col gap-3"
      >
        <h2
          id="compare-metrics-heading"
          className="text-lg font-semibold text-[var(--color-text)]"
        >
          Tabel Perbandingan Metrik Lengkap
        </h2>
        <CompareMetricsTable campusA={campusA} campusB={campusB} />
      </section>

      <section
        aria-labelledby="compare-programs-heading"
        className="flex flex-col gap-3"
      >
        <h2
          id="compare-programs-heading"
          className="text-lg font-semibold text-[var(--color-text)]"
        >
          Perbandingan Breakdown Prodi Irisan
        </h2>
        <CompareProgramsTable campusA={campusA} campusB={campusB} />
      </section>
    </div>
  );
}
