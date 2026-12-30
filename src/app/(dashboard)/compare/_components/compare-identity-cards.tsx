import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Info,
  MapPin,
  Minus,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  compareHigherIsBetter,
  type CompareCampusItem,
  type CompareGapResult,
} from "@/lib/compare/metrics";

const integerFormatter = new Intl.NumberFormat("id-ID");
const percentFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export interface CompareIdentityCardsProps {
  campusA: CompareCampusItem;
  campusB: CompareCampusItem;
}

interface CampusIdentityCardProps {
  campus: CompareCampusItem;
  slot: "A" | "B";
}

function CampusIdentityCard({ campus, slot }: CampusIdentityCardProps) {
  const isSlotA = slot === "A";
  const totalFollowers =
    campus.instagramFollowers +
    campus.tiktokFollowers +
    campus.youtubeFollowers;
  const distanceLabel = campus.isBenchmark
    ? "0 km — Titik Benchmark"
    : `${campus.distanceFromUbsiKm.toFixed(2)} km dari UBSI Surakarta`;
  const detailHref = `/kampus/${encodeURIComponent(campus.slug)}`;

  return (
    <article
      className="surface-card print-avoid-break flex flex-col justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5"
      style={{
        borderTopWidth: "4px",
        borderTopColor: isSlotA
          ? "var(--color-brand)"
          : "var(--color-ptn-border)",
      }}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="text-xs font-bold uppercase tracking-wide"
            style={{
              color: isSlotA ? "var(--color-brand)" : "var(--color-ptn-fg)",
            }}
          >
            {isSlotA ? "Kampus A — Basis" : "Kampus B — Pembanding"}
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {campus.isBenchmark ? (
              <span className="campus-badge inline-flex items-center gap-1 rounded-full bg-[var(--color-brand)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-brand-fg)]">
                <Star className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Benchmark</span>
              </span>
            ) : null}

            <span
              className={`campus-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                campus.institutionType === "PTN"
                  ? "campus-badge-ptn"
                  : "campus-badge-pts"
              }`}
            >
              {campus.institutionType}
            </span>

            <span className="campus-badge inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text)]">
              Akreditasi {campus.accreditation}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold leading-snug text-[var(--color-text)]">
            {campus.name}
          </h2>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--color-muted)]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{distanceLabel}</span>
            </span>
            {campus.regencyCity ? (
              <>
                <span aria-hidden="true">•</span>
                <span>{campus.regencyCity}</span>
              </>
            ) : null}
          </p>
        </div>

        {campus.isSampleData ? (
          <p className="campus-badge campus-badge-sample inline-flex w-fit items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Data Sampel — Siap Diperbarui via Admin</span>
          </p>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">
            Prodi Irisan ({campus.programCount})
          </span>
          {campus.programClusters.length > 0 ? (
            <ul
              aria-label={`Klaster program studi irisan ${campus.shortName}`}
              className="m-0 flex list-none flex-wrap gap-1.5 p-0"
            >
              {campus.programClusters.map((cluster) => (
                <li
                  key={cluster}
                  className="campus-badge rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-text)]"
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

        <dl className="m-0 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="campus-kpi-card rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-2.5">
            <dt className="text-xs font-medium text-[var(--color-muted)]">
              Total Mahasiswa
            </dt>
            <dd className="m-0 mt-1 text-base font-bold tabular-nums text-[var(--color-text)]">
              {integerFormatter.format(campus.latestTotalStudents)}
            </dd>
            {campus.latestAcademicPeriod ? (
              <dd className="m-0 text-xs text-[var(--color-muted)]">
                {campus.latestAcademicPeriod}
              </dd>
            ) : null}
          </div>

          <div className="campus-kpi-card rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-2.5">
            <dt className="text-xs font-medium text-[var(--color-muted)]">
              Total Followers
            </dt>
            <dd className="m-0 mt-1 text-base font-bold tabular-nums text-[var(--color-text)]">
              {integerFormatter.format(totalFollowers)}
            </dd>
            <dd className="m-0 text-xs text-[var(--color-muted)]">
              IG + TikTok + YT
            </dd>
          </div>

          <div className="campus-kpi-card rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-2.5">
            <dt className="text-xs font-medium text-[var(--color-muted)]">
              Rata-rata ER
            </dt>
            <dd className="m-0 mt-1 text-sm font-bold tabular-nums text-[var(--color-text)]">
              IG {percentFormatter.format(campus.igReelsAvgEr)}%
            </dd>
            <dd className="m-0 text-xs font-medium tabular-nums text-[var(--color-muted)]">
              TikTok {percentFormatter.format(campus.tiktokAvgEr)}%
            </dd>
          </div>
        </dl>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
        <p className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Terakhir diperbarui: {campus.dataUpdatedLabel}</span>
        </p>

        <Link
          href={detailHref}
          className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-brand)] px-3 py-1.5 text-xs font-semibold text-[var(--color-brand)] no-underline transition-colors hover:bg-[var(--color-brand-tint)]"
        >
          <span>Lihat Detail {campus.shortName}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Link>
      </footer>
    </article>
  );
}

interface QuickGapCardProps {
  title: string;
  gap: CompareGapResult;
  comparisonLine: string;
}

function QuickGapCard({ title, gap, comparisonLine }: QuickGapCardProps) {
  const isTie = gap.leader === "tie" || gap.leader === "neutral";

  return (
    <div className="surface-card print-avoid-break flex flex-col gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
      <span className="text-xs font-semibold text-[var(--color-muted)]">
        {title}
      </span>

      <div className="flex items-center gap-1.5">
        {isTie ? (
          <Minus
            className="h-4 w-4 shrink-0 text-[var(--color-muted)]"
            aria-hidden="true"
          />
        ) : (
          <TrendingUp
            className="h-4 w-4 shrink-0"
            style={{
              color:
                gap.leader === "A"
                  ? "var(--color-brand)"
                  : "var(--color-ptn-fg)",
            }}
            aria-hidden="true"
          />
        )}
        <span className="text-sm font-bold tabular-nums text-[var(--color-text)]">
          {gap.summaryText}
        </span>
      </div>

      <span className="text-xs tabular-nums text-[var(--color-muted)]">
        {comparisonLine}
      </span>
    </div>
  );
}

export function CompareIdentityCards({
  campusA,
  campusB,
}: CompareIdentityCardsProps) {
  const totalFollowersA =
    campusA.instagramFollowers +
    campusA.tiktokFollowers +
    campusA.youtubeFollowers;
  const totalFollowersB =
    campusB.instagramFollowers +
    campusB.tiktokFollowers +
    campusB.youtubeFollowers;

  const studentGap = compareHigherIsBetter({
    valueA: campusA.latestTotalStudents,
    valueB: campusB.latestTotalStudents,
    labelA: campusA.shortName,
    labelB: campusB.shortName,
    unit: "integer",
    suffix: "mhs",
  });

  const followersGap = compareHigherIsBetter({
    valueA: totalFollowersA,
    valueB: totalFollowersB,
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

  return (
    <section
      aria-label="Ringkasan identitas dan selisih cepat kampus"
      className="flex flex-col gap-4"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CampusIdentityCard campus={campusA} slot="A" />
        <CampusIdentityCard campus={campusB} slot="B" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <QuickGapCard
          title="Selisih Total Mahasiswa"
          gap={studentGap}
          comparisonLine={`${campusA.shortName}: ${integerFormatter.format(campusA.latestTotalStudents)} vs ${campusB.shortName}: ${integerFormatter.format(campusB.latestTotalStudents)}`}
        />
        <QuickGapCard
          title="Selisih Total Followers"
          gap={followersGap}
          comparisonLine={`${campusA.shortName}: ${integerFormatter.format(totalFollowersA)} vs ${campusB.shortName}: ${integerFormatter.format(totalFollowersB)}`}
        />
        <QuickGapCard
          title="Selisih Rata-rata Views Reels IG"
          gap={igViewsGap}
          comparisonLine={`${campusA.shortName}: ${integerFormatter.format(campusA.igReelsAvgViews)} vs ${campusB.shortName}: ${integerFormatter.format(campusB.igReelsAvgViews)}`}
        />
        <QuickGapCard
          title="Selisih Engagement Rate Reels IG"
          gap={igErGap}
          comparisonLine={`${campusA.shortName}: ${percentFormatter.format(campusA.igReelsAvgEr)}% vs ${campusB.shortName}: ${percentFormatter.format(campusB.igReelsAvgEr)}%`}
        />
      </div>
    </section>
  );
}
