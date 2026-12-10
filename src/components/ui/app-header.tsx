"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, GitCompareArrows, MapPin, Shield } from "lucide-react";
import { AccountMenuPopover } from "@/components/ui/account-menu-popover";
import type { Tables } from "@/types/database";

export interface AppHeaderProps {
  profile: Pick<Tables<"profiles">, "full_name" | "email" | "role">;
}

export function AppHeader({ profile }: AppHeaderProps) {
  const pathname = usePathname();
  const isAdmin = profile.role === "admin";

  const navItems = [
    { href: "/", label: "Peta", icon: MapPin },
    { href: "/compare", label: "Bandingkan", icon: GitCompareArrows },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  return (
    <header className="app-header no-print sticky top-0 z-40 h-14 w-full border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <a href="#main-heading" className="skip-link visually-hidden">
        Lewati ke konten utama
      </a>

      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <div className="flex shrink-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-brand-fg)",
              }}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="text-sm font-bold text-[var(--color-text)]">
                Peta Kompetitor
              </span>
              <span className="text-[0.7rem] font-medium text-[var(--color-muted)]">
                UBSI Surakarta
              </span>
            </div>
          </div>

          <nav aria-label="Utama" className="flex items-center">
            <ul className="flex items-center gap-1 sm:gap-1.5">
              {navItems.map(({ href, label, icon: Icon }) => {
                const isExactActive = pathname === href;
                const isSectionActive =
                  href === "/admin"
                    ? pathname === "/admin" || pathname.startsWith("/admin/")
                    : isExactActive;

                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isExactActive ? "page" : undefined}
                      className={`nav-link inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                        isSectionActive
                          ? "font-semibold text-[var(--color-brand)] underline decoration-2 underline-offset-4"
                          : "font-medium text-[var(--color-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
                      }`}
                      style={
                        isSectionActive
                          ? { backgroundColor: "var(--color-brand-tint)" }
                          : undefined
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <AccountMenuPopover profile={profile} />
      </div>
    </header>
  );
}
