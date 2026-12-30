"use client";

import type { ReactNode } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import type { CompareCampusItem } from "@/lib/compare/metrics";

export interface CompareSelectorBarProps {
  campuses: CompareCampusItem[];
  campusA: CompareCampusItem;
  campusB: CompareCampusItem;
  onChangeCampusA: (slug: string) => void;
  onChangeCampusB: (slug: string) => void;
  onSwap: () => void;
  onResetBenchmark: () => void;
  showResetBenchmark: boolean;
  actionsSlot?: ReactNode;
}

function formatCampusOptionLabel(campus: CompareCampusItem): string {
  const benchmarkTag = campus.isBenchmark ? " (Benchmark)" : "";
  return `${campus.name}${benchmarkTag} — ${campus.institutionType}`;
}

export function CompareSelectorBar({
  campuses,
  campusA,
  campusB,
  onChangeCampusA,
  onChangeCampusB,
  onSwap,
  onResetBenchmark,
  showResetBenchmark,
  actionsSlot,
}: CompareSelectorBarProps) {
  return (
    <section
      aria-label="Pemilih kampus perbandingan"
      className="surface-card no-print flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor="compare-select-a"
            className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand)]"
          >
            Kampus A (Basis)
          </label>
          <select
            id="compare-select-a"
            value={campusA.slug}
            onChange={(event) => onChangeCampusA(event.target.value)}
            className="w-full rounded-lg px-3 py-2 text-sm font-medium"
          >
            {campuses.map((campus) => (
              <option
                key={campus.id}
                value={campus.slug}
                disabled={campus.slug === campusB.slug}
              >
                {formatCampusOptionLabel(campus)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:pb-0.5">
          <button
            type="button"
            onClick={onSwap}
            aria-label="Tukar posisi Kampus A dan Kampus B"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] md:w-auto"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tukar</span>
          </button>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <label
            htmlFor="compare-select-b"
            className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]"
          >
            Kampus B (Pembanding)
          </label>
          <select
            id="compare-select-b"
            value={campusB.slug}
            onChange={(event) => onChangeCampusB(event.target.value)}
            className="w-full rounded-lg px-3 py-2 text-sm font-medium"
          >
            {campuses.map((campus) => (
              <option
                key={campus.id}
                value={campus.slug}
                disabled={campus.slug === campusA.slug}
              >
                {formatCampusOptionLabel(campus)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showResetBenchmark || actionsSlot ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
          <div>
            {showResetBenchmark ? (
              <button
                type="button"
                onClick={onResetBenchmark}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)]"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Kembalikan UBSI sebagai Basis</span>
              </button>
            ) : null}
          </div>

          {actionsSlot ? (
            <div className="flex flex-wrap items-center gap-2">
              {actionsSlot}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
