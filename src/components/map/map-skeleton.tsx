import { MapPin } from "lucide-react";

export function MapSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat peta interaktif Solo Raya"
      className="relative flex h-[calc(100dvh-3.5rem)] w-full items-center justify-center overflow-hidden bg-[var(--color-bg)]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 motion-safe:animate-pulse"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in oklab, var(--color-border) 22%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--color-border) 22%, transparent) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="surface-card relative z-10 flex items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-medium text-[var(--color-text)] shadow-sm">
        <MapPin
          className="h-4 w-4 shrink-0 text-[var(--color-brand)] motion-safe:animate-pulse"
          aria-hidden="true"
        />
        <span>Memuat peta Solo Raya...</span>
      </div>
    </div>
  );
}
