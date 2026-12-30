import type { ReactNode } from "react";

export interface ChartFallbackRow {
  label: string;
  values: string[];
}

export interface AccessibleChartCardProps {
  title: string;
  description: string;
  tableSummaryLabel: string;
  tableHeaders: string[];
  tableRows: ChartFallbackRow[];
  emptyMessage?: string;
  isEmpty?: boolean;
  children: ReactNode;
}

export function AccessibleChartCard({
  title,
  description,
  tableSummaryLabel,
  tableHeaders,
  tableRows,
  emptyMessage = "Belum ada data metrik untuk divisualisasikan.",
  isEmpty = false,
  children,
}: AccessibleChartCardProps) {
  return (
    <figure
      className="surface-card print-avoid-break m-0 flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5"
      style={{ contain: "layout style paint" }}
    >
      <figcaption className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-[var(--color-text)]">
          {title}
        </h3>
        <p className="text-xs text-[var(--color-muted)]">{description}</p>
      </figcaption>

      {isEmpty ? (
        <div className="flex h-[280px] w-full items-center justify-center rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-center text-sm text-[var(--color-muted)]">
          {emptyMessage}
        </div>
      ) : (
        <div
          className="h-[280px] w-full min-w-0"
          role="img"
          aria-label={title}
        >
          {children}
        </div>
      )}

      <details className="no-print-collapse rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-2">
        <summary className="cursor-pointer py-1 text-xs font-semibold text-[var(--color-brand)] select-none">
          {tableSummaryLabel}
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs text-[var(--color-text)]">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                {tableHeaders.map((header, index) => (
                  <th
                    key={`${header}-${index}`}
                    scope="col"
                    className={`px-2 py-1.5 font-semibold text-[var(--color-muted)] ${
                      index > 0 ? "text-right" : "text-left"
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => (
                <tr
                  key={row.label}
                  className="border-b border-[var(--color-border)]/40 last:border-b-0"
                >
                  <th
                    scope="row"
                    className="px-2 py-1.5 text-left font-medium text-[var(--color-text)]"
                  >
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td
                      key={`${row.label}-${index}`}
                      className="px-2 py-1.5 text-right tabular-nums text-[var(--color-text)]"
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
