"use client";

import { Printer } from "lucide-react";

export interface PrintReportButtonProps {
  label?: string;
  onBeforePrint?: () => void;
}

export function PrintReportButton({
  label = "Cetak / Export PDF",
  onBeforePrint,
}: PrintReportButtonProps) {
  const handlePrint = () => {
    onBeforePrint?.();
    window.print();
  };

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="no-print inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-brand)] bg-[var(--color-brand)] px-3.5 py-2 text-sm font-semibold text-[var(--color-brand-fg)] transition-opacity hover:opacity-90"
    >
      <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
