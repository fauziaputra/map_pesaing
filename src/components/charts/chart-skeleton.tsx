export interface ChartSkeletonProps {
  title?: string;
}

export function ChartSkeleton({ title }: ChartSkeletonProps) {
  return (
    <div
      aria-busy="true"
      className="surface-card flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5"
      style={{ contain: "layout style paint" }}
    >
      <span className="visually-hidden">
        {title ? `Memuat grafik ${title}...` : "Memuat grafik perbandingan..."}
      </span>

      <div className="flex flex-col gap-1.5">
        {title ? (
          <p className="text-base font-semibold text-[var(--color-text)]">
            {title}
          </p>
        ) : (
          <div className="h-5 w-52 animate-pulse rounded bg-[var(--color-surface-subtle)] motion-reduce:animate-none" />
        )}
        <div className="h-3.5 w-72 max-w-full animate-pulse rounded bg-[var(--color-surface-subtle)] motion-reduce:animate-none" />
      </div>

      <div className="flex h-[280px] w-full items-end gap-4 rounded-lg bg-[var(--color-surface-subtle)] p-5">
        <div className="h-2/5 flex-1 animate-pulse rounded-t bg-[var(--color-border)]/25 motion-reduce:animate-none" />
        <div className="h-3/4 flex-1 animate-pulse rounded-t bg-[var(--color-border)]/25 motion-reduce:animate-none" />
        <div className="h-1/2 flex-1 animate-pulse rounded-t bg-[var(--color-border)]/25 motion-reduce:animate-none" />
        <div className="h-4/5 flex-1 animate-pulse rounded-t bg-[var(--color-border)]/25 motion-reduce:animate-none" />
      </div>

      <div className="h-9 w-full animate-pulse rounded-lg bg-[var(--color-surface-subtle)] motion-reduce:animate-none" />
    </div>
  );
}
