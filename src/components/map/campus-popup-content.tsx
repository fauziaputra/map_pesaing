"use client";

import { useRef, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ExternalLink,
  GitCompareArrows,
  Info,
  MapPin,
  Star,
} from "lucide-react";
import type { MapCampusItem } from "@/lib/dal/campuses";
import { sanitizeHttpUrl } from "@/lib/security/url";
import { navigateWithViewTransition } from "@/lib/utils/view-transition";

const integerFormatter = new Intl.NumberFormat("id-ID");
const erFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export interface CampusPopupContentProps {
  campus: MapCampusItem;
}

export function CampusPopupContent({ campus }: CampusPopupContentProps) {
  const router = useRouter();
  const titleRef = useRef<HTMLHeadingElement>(null);

  const detailHref = `/kampus/${encodeURIComponent(campus.slug)}`;
  const compareHref = `/compare?target=${encodeURIComponent(campus.slug)}`;

  const externalLinks = [
    {
      key: "website",
      label: "Website",
      url: sanitizeHttpUrl(campus.websiteUrl),
      ariaLabel: `Website ${campus.shortName} (buka di tab baru)`,
    },
    {
      key: "instagram",
      label: "Instagram",
      url: sanitizeHttpUrl(campus.instagramUrl),
      ariaLabel: `Instagram ${campus.shortName} (buka di tab baru)`,
    },
    {
      key: "tiktok",
      label: "TikTok",
      url: sanitizeHttpUrl(campus.tiktokUrl),
      ariaLabel: `TikTok ${campus.shortName} (buka di tab baru)`,
    },
    {
      key: "youtube",
      label: "YouTube",
      url: sanitizeHttpUrl(campus.youtubeUrl),
      ariaLabel: `YouTube ${campus.shortName} (buka di tab baru)`,
    },
  ].filter(
    (
      item,
    ): item is {
      key: string;
      label: string;
      url: string;
      ariaLabel: string;
    } => item.url !== null,
  );

  const distanceLabel = campus.isBenchmark
    ? "0 km - Titik Benchmark"
    : `${campus.distanceFromUbsiKm.toFixed(2)} km dari UBSI`;

  const handleDetailClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    navigateWithViewTransition({
      navigate: () => router.push(detailHref),
      sourceElement: titleRef.current,
      transitionName: "campus-detail-title",
    });
  };

  return (
    <article className="flex flex-col gap-3 text-[var(--color-text)]">
      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {campus.isBenchmark ? (
            <span className="campus-badge inline-flex items-center gap-1 rounded-full bg-[var(--color-brand)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-brand-fg)]">
              <Star className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Benchmark</span>
            </span>
          ) : null}

          <span
            className={`campus-badge inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              campus.institutionType === "PTN"
                ? "campus-badge-ptn"
                : "campus-badge-pts"
            }`}
          >
            {campus.institutionType}
          </span>

          <span className="campus-badge inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text)]">
            Akreditasi {campus.accreditation}
          </span>
        </div>

        <h3
          ref={titleRef}
          className="w-fit text-sm font-bold leading-snug text-[var(--color-text)]"
        >
          {campus.name}
        </h3>

        <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)]">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{distanceLabel}</span>
        </p>

        {campus.isSampleData ? (
          <p className="campus-badge campus-badge-sample inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Data Sampel - Siap Diperbarui via Admin</span>
          </p>
        ) : null}
      </header>

      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
          Prodi Irisan
        </span>
        {campus.programClusters.length > 0 ? (
          <ul
            aria-label="Program studi irisan"
            className="m-0 flex list-none flex-wrap gap-1.5 p-0"
          >
            {campus.programClusters.map((cluster) => (
              <li
                key={cluster}
                className="campus-badge rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-xs font-semibold text-[var(--color-text)]"
              >
                {cluster}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[var(--color-muted)]">
            Belum ada data prodi irisan
          </p>
        )}
      </div>

      <dl className="m-0 grid grid-cols-2 gap-2">
        <div className="campus-kpi-card rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-2">
          <dt className="text-[11px] font-medium text-[var(--color-muted)]">
            Total Mahasiswa Aktif
          </dt>
          <dd className="m-0 mt-0.5 text-sm font-bold tabular-nums text-[var(--color-text)]">
            {integerFormatter.format(campus.latestTotalStudents)}
          </dd>
          {campus.latestAcademicPeriod ? (
            <dd className="m-0 text-[11px] text-[var(--color-muted)]">
              {campus.latestAcademicPeriod}
            </dd>
          ) : null}
        </div>

        <div className="campus-kpi-card rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-2">
          <dt className="text-[11px] font-medium text-[var(--color-muted)]">
            Rata-rata Views Reels IG
          </dt>
          <dd className="m-0 mt-0.5 text-sm font-bold tabular-nums text-[var(--color-text)]">
            {integerFormatter.format(campus.igReelsAvgViews)}
          </dd>
          <dd className="m-0 text-[11px] font-medium tabular-nums text-[var(--color-muted)]">
            ER {erFormatter.format(campus.igReelsAvgEr)}%
          </dd>
        </div>
      </dl>

      {externalLinks.length > 0 ? (
        <ul
          aria-label={`Tautan resmi ${campus.shortName}`}
          className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0"
        >
          {externalLinks.map(({ key, label, url, ariaLabel }) => (
            <li key={key}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ariaLabel}
                className="campus-popup-link inline-flex items-center gap-1 text-xs font-medium underline underline-offset-2"
              >
                <span>{label}</span>
                <ExternalLink
                  className="h-3 w-3 shrink-0"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col gap-1.5 border-t border-[var(--color-border)] pt-2.5">
        <Link
          href={detailHref}
          onClick={handleDetailClick}
          className="campus-popup-primary inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold no-underline transition-opacity hover:opacity-90"
        >
          <span>Lihat Detail Analitik</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Link>

        {!campus.isBenchmark ? (
          <Link
            href={compareHref}
            className="campus-popup-secondary inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold no-underline transition-colors"
          >
            <GitCompareArrows
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>Bandingkan dengan UBSI</span>
          </Link>
        ) : null}
      </div>
    </article>
  );
}
