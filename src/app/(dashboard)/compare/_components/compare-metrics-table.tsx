import { ArrowUpRight, Info, Minus } from "lucide-react";
import {
  compareAccreditation,
  compareHigherIsBetter,
  type CompareCampusItem,
  type CompareGapResult,
} from "@/lib/compare/metrics";

const integerFormatter = new Intl.NumberFormat("id-ID");
const percentFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const distanceFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export interface CompareGapBadgeProps {
  gap: CompareGapResult;
}

export function CompareGapBadge({ gap }: CompareGapBadgeProps) {
  if (gap.leader === "A") {
    return (
      <div className="flex flex-col items-start gap-0.5">
        <span className="campus-badge inline-flex items-center gap-1 rounded-md border border-[var(--color-brand)] bg-[var(--color-brand-tint)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--color-brand)]">
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{gap.summaryText}</span>
        </span>
        {gap.detailText ? (
          <span className="text-[11px] tabular-nums text-[var(--color-muted)]">
            {gap.detailText}
          </span>
        ) : null}
      </div>
    );
  }

  if (gap.leader === "B") {
    return (
      <div className="flex flex-col items-start gap-0.5">
        <span className="campus-badge campus-badge-ptn inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums">
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{gap.summaryText}</span>
        </span>
        {gap.detailText ? (
          <span className="text-[11px] tabular-nums text-[var(--color-muted)]">
            {gap.detailText}
          </span>
        ) : null}
      </div>
    );
  }

  if (gap.leader === "tie") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-muted)]">
        <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{gap.summaryText}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-muted)]">
      <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{gap.summaryText}</span>
    </span>
  );
}

export interface CompareMetricsTableProps {
  campusA: CompareCampusItem;
  campusB: CompareCampusItem;
}

export function CompareMetricsTable({
  campusA,
  campusB,
}: CompareMetricsTableProps) {
  const institutionGap: CompareGapResult =
    campusA.institutionType === campusB.institutionType
      ? {
          leader: "neutral",
          summaryText: `Sama (${campusA.institutionType})`,
          detailText: null,
        }
      : {
          leader: "neutral",
          summaryText: `Berbeda (${campusA.institutionType} vs ${campusB.institutionType})`,
          detailText: null,
        };

  const accreditationGap = compareAccreditation({
    accreditationA: campusA.accreditation,
    accreditationB: campusB.accreditation,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
  });

  const distanceDiffKm = Math.abs(
    campusA.distanceFromUbsiKm - campusB.distanceFromUbsiKm,
  );
  const distanceGap: CompareGapResult = {
    leader: "neutral",
    summaryText: `Selisih ${distanceFormatter.format(distanceDiffKm)} km`,
    detailText: null,
  };

  const programCountGap = compareHigherIsBetter({
    valueA: campusA.programCount,
    valueB: campusB.programCount,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "program",
    suffix: "prodi",
  });

  const studentsGap = compareHigherIsBetter({
    valueA: campusA.latestTotalStudents,
    valueB: campusB.latestTotalStudents,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "integer",
    suffix: "mhs",
  });

  const igFollowersGap = compareHigherIsBetter({
    valueA: campusA.instagramFollowers,
    valueB: campusB.instagramFollowers,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "integer",
  });

  const tiktokFollowersGap = compareHigherIsBetter({
    valueA: campusA.tiktokFollowers,
    valueB: campusB.tiktokFollowers,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "integer",
  });

  const youtubeFollowersGap = compareHigherIsBetter({
    valueA: campusA.youtubeFollowers,
    valueB: campusB.youtubeFollowers,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "integer",
  });

  const igViewsGap = compareHigherIsBetter({
    valueA: campusA.igReelsAvgViews,
    valueB: campusB.igReelsAvgViews,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "integer",
    suffix: "views",
  });

  const igErGap = compareHigherIsBetter({
    valueA: campusA.igReelsAvgEr,
    valueB: campusB.igReelsAvgEr,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "percent",
    suffix: "ER",
  });

  const tiktokViewsGap = compareHigherIsBetter({
    valueA: campusA.tiktokAvgViews,
    valueB: campusB.tiktokAvgViews,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "integer",
    suffix: "views",
  });

  const tiktokErGap = compareHigherIsBetter({
    valueA: campusA.tiktokAvgEr,
    valueB: campusB.tiktokAvgEr,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "percent",
    suffix: "ER",
  });

  const rows = [
    {
      id: "institution-type",
      label: "Status Institusi",
      valueA: (
        <span
          className={`campus-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            campusA.institutionType === "PTN"
              ? "campus-badge-ptn"
              : "campus-badge-pts"
          }`}
        >
          {campusA.institutionType}
        </span>
      ),
      valueB: (
        <span
          className={`campus-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            campusB.institutionType === "PTN"
              ? "campus-badge-ptn"
              : "campus-badge-pts"
          }`}
        >
          {campusB.institutionType}
        </span>
      ),
      gap: institutionGap,
    },
    {
      id: "accreditation",
      label: "Akreditasi Institusi",
      valueA: <span className="font-medium">{campusA.accreditation}</span>,
      valueB: <span className="font-medium">{campusB.accreditation}</span>,
      gap: accreditationGap,
    },
    {
      id: "distance",
      label: "Jarak dari UBSI Surakarta",
      valueA: (
        <span className="tabular-nums">
          {campusA.isBenchmark
            ? "0 km (Benchmark)"
            : `${distanceFormatter.format(campusA.distanceFromUbsiKm)} km`}
        </span>
      ),
      valueB: (
        <span className="tabular-nums">
          {campusB.isBenchmark
            ? "0 km (Benchmark)"
            : `${distanceFormatter.format(campusB.distanceFromUbsiKm)} km`}
        </span>
      ),
      gap: distanceGap,
    },
    {
      id: "program-clusters",
      label: "Prodi Irisan (SI/SIA/IF)",
      valueA: (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium tabular-nums">
            {campusA.programCount} prodi
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            {campusA.programClusters.length > 0
              ? campusA.programClusters.join(", ")
              : "Belum ada data"}
          </span>
        </div>
      ),
      valueB: (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium tabular-nums">
            {campusB.programCount} prodi
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            {campusB.programClusters.length > 0
              ? campusB.programClusters.join(", ")
              : "Belum ada data"}
          </span>
        </div>
      ),
      gap: programCountGap,
    },
    {
      id: "latest-students",
      label: "Total Mahasiswa Terbaru",
      valueA: (
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold tabular-nums">
            {integerFormatter.format(campusA.latestTotalStudents)}
          </span>
          {campusA.latestAcademicPeriod ? (
            <span className="text-xs text-[var(--color-muted)]">
              {campusA.latestAcademicPeriod}
            </span>
          ) : null}
        </div>
      ),
      valueB: (
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold tabular-nums">
            {integerFormatter.format(campusB.latestTotalStudents)}
          </span>
          {campusB.latestAcademicPeriod ? (
            <span className="text-xs text-[var(--color-muted)]">
              {campusB.latestAcademicPeriod}
            </span>
          ) : null}
        </div>
      ),
      gap: studentsGap,
    },
    {
      id: "ig-followers",
      label: "Followers Instagram",
      valueA: (
        <span className="tabular-nums">
          {integerFormatter.format(campusA.instagramFollowers)}
        </span>
      ),
      valueB: (
        <span className="tabular-nums">
          {integerFormatter.format(campusB.instagramFollowers)}
        </span>
      ),
      gap: igFollowersGap,
    },
    {
      id: "tiktok-followers",
      label: "Followers TikTok",
      valueA: (
        <span className="tabular-nums">
          {integerFormatter.format(campusA.tiktokFollowers)}
        </span>
      ),
      valueB: (
        <span className="tabular-nums">
          {integerFormatter.format(campusB.tiktokFollowers)}
        </span>
      ),
      gap: tiktokFollowersGap,
    },
    {
      id: "youtube-followers",
      label: "Followers YouTube",
      valueA: (
        <span className="tabular-nums">
          {integerFormatter.format(campusA.youtubeFollowers)}
        </span>
      ),
      valueB: (
        <span className="tabular-nums">
          {integerFormatter.format(campusB.youtubeFollowers)}
        </span>
      ),
      gap: youtubeFollowersGap,
    },
    {
      id: "ig-reels-views",
      label: "Rata-rata Views Reels IG",
      valueA: (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium tabular-nums">
            {integerFormatter.format(Math.round(campusA.igReelsAvgViews))}
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            {campusA.igReelsCount} konten
          </span>
        </div>
      ),
      valueB: (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium tabular-nums">
            {integerFormatter.format(Math.round(campusB.igReelsAvgViews))}
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            {campusB.igReelsCount} konten
          </span>
        </div>
      ),
      gap: igViewsGap,
    },
    {
      id: "ig-reels-er",
      label: "Engagement Rate Reels IG",
      valueA: (
        <span className="font-medium tabular-nums">
          {percentFormatter.format(campusA.igReelsAvgEr)}%
        </span>
      ),
      valueB: (
        <span className="font-medium tabular-nums">
          {percentFormatter.format(campusB.igReelsAvgEr)}%
        </span>
      ),
      gap: igErGap,
    },
    {
      id: "tiktok-views",
      label: "Rata-rata Views TikTok",
      valueA: (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium tabular-nums">
            {integerFormatter.format(Math.round(campusA.tiktokAvgViews))}
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            {campusA.tiktokCount} konten
          </span>
        </div>
      ),
      valueB: (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium tabular-nums">
            {integerFormatter.format(Math.round(campusB.tiktokAvgViews))}
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            {campusB.tiktokCount} konten
          </span>
        </div>
      ),
      gap: tiktokViewsGap,
    },
    {
      id: "tiktok-er",
      label: "Engagement Rate TikTok",
      valueA: (
        <span className="font-medium tabular-nums">
          {percentFormatter.format(campusA.tiktokAvgEr)}%
        </span>
      ),
      valueB: (
        <span className="font-medium tabular-nums">
          {percentFormatter.format(campusB.tiktokAvgEr)}%
        </span>
      ),
      gap: tiktokErGap,
    },
  ];

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="compare-metrics-heading"
      className="responsive-table-region surface-card"
    >
      <table className="responsive-table">
        <caption>
          Perbandingan 12 indikator utama antara {campusA.shortName} dan{" "}
          {campusB.shortName}
        </caption>
        <thead>
          <tr>
            <th scope="col">Indikator</th>
            <th scope="col">{campusA.shortName}</th>
            <th scope="col">{campusB.shortName}</th>
            <th scope="col">Selisih / Catatan</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.label}</th>
              <td data-label={campusA.shortName}>{row.valueA}</td>
              <td data-label={campusB.shortName}>{row.valueB}</td>
              <td data-label="Selisih / Catatan">
                <CompareGapBadge gap={row.gap} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
