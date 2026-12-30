export interface PrintReportHeaderProps {
  reportTitle: string;
  reportSubtitle: string;
  printedAtLabel: string;
}

export function PrintReportHeader({
  reportTitle,
  reportSubtitle,
  printedAtLabel,
}: PrintReportHeaderProps) {
  return (
    <header className="print-avoid-break mb-4 hidden flex-col gap-1 border-b-2 border-[var(--color-brand)] pb-3 print:flex">
      <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-[var(--color-brand)]">
        Divisi Markom Analytic — UBSI Kampus Surakarta
      </p>
      <p className="m-0 text-lg font-bold leading-snug text-[var(--color-text)]">
        {reportTitle}
      </p>
      <p className="m-0 text-sm font-semibold text-[var(--color-text)]">
        {reportSubtitle}
      </p>
      <p className="m-0 text-xs text-[var(--color-muted)]">
        Dicetak pada: {printedAtLabel} • Dokumen Internal (Rahasia)
      </p>
    </header>
  );
}
