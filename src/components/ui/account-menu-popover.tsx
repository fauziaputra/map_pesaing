"use client";

import { useId, useState } from "react";
import { ChevronDown, LogOut, ShieldCheck, User } from "lucide-react";
import { broadcastLogoutToOtherTabs } from "@/components/ui/session-timeout-guard";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import type { Tables } from "@/types/database";

export interface AccountMenuPopoverProps {
  profile: Pick<Tables<"profiles">, "full_name" | "email" | "role">;
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AccountMenuPopover({ profile }: AccountMenuPopoverProps) {
  const popoverId = useId();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isAdmin = profile.role === "admin";
  const roleLabel = isAdmin ? "Admin" : "Viewer";
  const initials = getInitials(profile.full_name, profile.email);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // Tetap arahkan ke /login walau jaringan terputus agar sesi lokal dibersihkan
    } finally {
      // Siarkan setelah logout server selesai agar tab lain ikut keluar tanpa memantul dari /login
      broadcastLogoutToOtherTabs();
      // Sengaja full document reload agar memori & Router Cache klien bersih total setelah Clear-Site-Data
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    }
  }

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        popoverTarget={popoverId}
        aria-label="Menu akun dan tema"
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)]"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
          style={{
            backgroundColor: "var(--color-brand)",
            color: "var(--color-brand-fg)",
          }}
        >
          {initials}
        </span>
        <ChevronDown
          className="h-4 w-4 text-[var(--color-muted)]"
          aria-hidden="true"
        />
      </button>

      <div
        id={popoverId}
        popover="auto"
        className="account-popover no-print"
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 border-b border-[var(--color-border)] pb-3">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                {profile.full_name || "Pengguna Internal"}
              </p>
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--color-border)] px-2 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-brand-tint)",
                  color: "var(--color-brand)",
                }}
              >
                {isAdmin ? (
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{roleLabel}</span>
              </span>
            </div>
            <p className="truncate text-xs text-[var(--color-muted)]">
              {profile.email}
            </p>
          </div>

          <ThemeSwitcher />

          <div className="border-t border-[var(--color-border)] pt-3">
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--color-danger)] px-3 py-2 text-sm font-semibold text-[var(--color-danger)] transition-colors hover:bg-[var(--color-danger-tint)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isLoggingOut ? "Keluar..." : "Keluar (Logout)"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
