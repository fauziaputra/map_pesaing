"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Info, X } from "lucide-react";

export function DashboardNoticeBanner() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const notice = searchParams.get("notice");
  if (notice !== "admin_only") {
    return null;
  }

  function handleDismiss() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("notice");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div
      role="status"
      className="notice-banner no-print border-b border-[var(--color-border)] px-3 py-2 sm:px-6"
      style={{ backgroundColor: "var(--color-brand-tint)" }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-sm text-[var(--color-text)]">
        <div className="flex items-center gap-2">
          <Info
            className="h-4 w-4 shrink-0 text-[var(--color-brand)]"
            aria-hidden="true"
          />
          <p>
            Halaman <strong>/admin</strong> khusus untuk akun{" "}
            <strong>Tim Markom Analytic</strong> (role admin).
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tutup</span>
        </button>
      </div>
    </div>
  );
}
