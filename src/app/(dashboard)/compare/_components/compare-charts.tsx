"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
  type TooltipValueType,
} from "recharts";
import { AccessibleChartCard } from "@/components/charts/accessible-chart-card";
import type { CompareCampusItem } from "@/lib/compare/metrics";

// Dimensi eksak untuk A4 Portrait (margin 12mm -> area konten ~670px) tanpa ResponsiveContainer
const PRINT_CHART_WIDTH = 600;
const PRINT_CHART_HEIGHT = 215;

const integerFmt = new Intl.NumberFormat("id-ID");
const compactFmt = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const percentFmt = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", onStoreChange);
  return () => {
    mediaQuery.removeEventListener("change", onStoreChange);
  };
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

interface CompareBarDatum {
  metric: string;
  valueA: number;
  valueB: number;
}

interface CompareTooltipExtraProps {
  unit: "integer" | "percent";
}

function CompareTooltipContent({
  active,
  label,
  payload,
  unit,
}: Pick<
  TooltipContentProps<TooltipValueType, string | number>,
  "active" | "label" | "payload"
> &
  CompareTooltipExtraProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text)] shadow-lg">
      <p className="mb-1.5 font-semibold text-[var(--color-text)]">{label}</p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {payload.map((entry, index) => {
          const rawValue = entry.value;
          const numericValue =
            typeof rawValue === "number"
              ? rawValue
              : typeof rawValue === "string"
                ? Number(rawValue)
                : 0;
          const safeValue = Number.isFinite(numericValue) ? numericValue : 0;
          const formattedValue =
            unit === "percent"
              ? `${percentFmt.format(safeValue)}%`
              : integerFmt.format(Math.round(safeValue));

          return (
            <li
              key={`${String(entry.dataKey ?? index)}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="inline-flex items-center gap-1.5 text-[var(--color-muted)]">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                  style={{
                    backgroundColor:
                      typeof entry.color === "string"
                        ? entry.color
                        : "var(--color-brand)",
                  }}
                />
                <span>{entry.name}</span>
              </span>
              <span className="font-semibold tabular-nums text-[var(--color-text)]">
                {formattedValue}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface CompareBarChartPairProps {
  data: CompareBarDatum[];
  labelA: string;
  labelB: string;
  unit: "integer" | "percent";
  prefersReducedMotion: boolean;
}

/**
 * Merender grafik responsif untuk layar (`print:hidden`) sekaligus grafik SVG berdimensi A4
 * deterministik untuk cetak (`hidden print:flex`) agar tidak pernah terpotong atau collapse
 * oleh inner div 0x0 milik ResponsiveContainer saat Print Preview.
 */
function CompareBarChartPair({
  data,
  labelA,
  labelB,
  unit,
  prefersReducedMotion,
}: CompareBarChartPairProps) {
  const formatYAxis = (value: number) =>
    unit === "percent" ? `${value}%` : compactFmt.format(value);

  const chartCore = (isPrintVariant: boolean) => (
    <BarChart
      width={isPrintVariant ? PRINT_CHART_WIDTH : undefined}
      height={isPrintVariant ? PRINT_CHART_HEIGHT : undefined}
      data={data}
      margin={{ top: 12, right: 16, left: 4, bottom: 4 }}
      barGap={6}
    >
      <CartesianGrid
        strokeDasharray="3 3"
        stroke="var(--color-border)"
        strokeOpacity={0.35}
        vertical={false}
      />
      <XAxis
        dataKey="metric"
        tick={{ fill: "var(--color-muted)", fontSize: 12 }}
        axisLine={{ stroke: "var(--color-border)" }}
        tickLine={false}
      />
      <YAxis
        width={56}
        tick={{ fill: "var(--color-muted)", fontSize: 12 }}
        axisLine={false}
        tickLine={false}
        tickFormatter={formatYAxis}
      />
      {!isPrintVariant ? (
        <Tooltip
          cursor={{ fill: "var(--color-surface-subtle)" }}
          content={(props) => <CompareTooltipContent {...props} unit={unit} />}
        />
      ) : null}
      <Bar
        dataKey="valueA"
        name={labelA}
        fill="var(--color-brand)"
        radius={[6, 6, 0, 0]}
        maxBarSize={48}
        isAnimationActive={!isPrintVariant && !prefersReducedMotion}
      />
      <Bar
        dataKey="valueB"
        name={labelB}
        fill="var(--color-ptn-border)"
        radius={[6, 6, 0, 0]}
        maxBarSize={48}
        isAnimationActive={!isPrintVariant && !prefersReducedMotion}
      />
    </BarChart>
  );

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="min-h-0 flex-1 print:hidden">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {chartCore(false)}
        </ResponsiveContainer>
      </div>

      <div className="print-chart-wrapper hidden w-full justify-center print:flex">
        {chartCore(true)}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-medium text-[var(--color-text)]">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="chart-legend-swatch inline-block h-3 w-3 shrink-0 rounded-xs"
            style={{ backgroundColor: "var(--color-brand)" }}
          />
          <span>{labelA}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="chart-legend-swatch inline-block h-3 w-3 shrink-0 rounded-xs"
            style={{ backgroundColor: "var(--color-ptn-border)" }}
          />
          <span>{labelB}</span>
        </span>
      </div>
    </div>
  );
}

export interface CompareChartsProps {
  campusA: CompareCampusItem;
  campusB: CompareCampusItem;
}

export function CompareCharts({ campusA, campusB }: CompareChartsProps) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const followersData: CompareBarDatum[] = [
    {
      metric: "Instagram",
      valueA: campusA.instagramFollowers,
      valueB: campusB.instagramFollowers,
    },
    {
      metric: "TikTok",
      valueA: campusA.tiktokFollowers,
      valueB: campusB.tiktokFollowers,
    },
    {
      metric: "YouTube",
      valueA: campusA.youtubeFollowers,
      valueB: campusB.youtubeFollowers,
    },
  ];
  const isFollowersEmpty = followersData.every(
    (item) => item.valueA === 0 && item.valueB === 0,
  );

  const viewsData: CompareBarDatum[] = [
    {
      metric: "Reels Instagram",
      valueA: campusA.igReelsAvgViews,
      valueB: campusB.igReelsAvgViews,
    },
    {
      metric: "Video TikTok",
      valueA: campusA.tiktokAvgViews,
      valueB: campusB.tiktokAvgViews,
    },
  ];
  const isViewsEmpty = viewsData.every(
    (item) => item.valueA === 0 && item.valueB === 0,
  );

  const erData: CompareBarDatum[] = [
    {
      metric: "Reels Instagram",
      valueA: campusA.igReelsAvgEr,
      valueB: campusB.igReelsAvgEr,
    },
    {
      metric: "Video TikTok",
      valueA: campusA.tiktokAvgEr,
      valueB: campusB.tiktokAvgEr,
    },
  ];
  const isErEmpty = erData.every(
    (item) => item.valueA === 0 && item.valueB === 0,
  );

  const tableHeaders = ["Platform", campusA.shortName, campusB.shortName];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 print:grid-cols-1">
      <div className="lg:col-span-2 print:col-span-1">
        <AccessibleChartCard
          title="Perbandingan Followers Lintas Platform"
          description={`Jumlah pengikut akun resmi Instagram, TikTok, dan YouTube antara ${campusA.shortName} dan ${campusB.shortName}.`}
          tableSummaryLabel="Lihat data tabel: Perbandingan Followers Lintas Platform"
          tableHeaders={tableHeaders}
          tableRows={followersData.map((row) => ({
            label: row.metric,
            values: [
              integerFmt.format(row.valueA),
              integerFmt.format(row.valueB),
            ],
          }))}
          isEmpty={isFollowersEmpty}
          emptyMessage="Belum ada data followers media sosial untuk kedua kampus."
        >
          <CompareBarChartPair
            data={followersData}
            labelA={campusA.shortName}
            labelB={campusB.shortName}
            unit="integer"
            prefersReducedMotion={prefersReducedMotion}
          />
        </AccessibleChartCard>
      </div>

      <AccessibleChartCard
        title="Perbandingan Rata-rata Views Konten"
        description={`Berdasarkan ${campusA.igReelsCount} Reels & ${campusA.tiktokCount} TikTok (${campusA.shortName}) vs ${campusB.igReelsCount} Reels & ${campusB.tiktokCount} TikTok (${campusB.shortName}).`}
        tableSummaryLabel="Lihat data tabel: Perbandingan Rata-rata Views Konten"
        tableHeaders={tableHeaders}
        tableRows={viewsData.map((row) => ({
          label: row.metric,
          values: [
            integerFmt.format(Math.round(row.valueA)),
            integerFmt.format(Math.round(row.valueB)),
          ],
        }))}
        isEmpty={isViewsEmpty}
        emptyMessage="Belum ada data views Reels Instagram maupun Video TikTok."
      >
        <CompareBarChartPair
          data={viewsData}
          labelA={campusA.shortName}
          labelB={campusB.shortName}
          unit="integer"
          prefersReducedMotion={prefersReducedMotion}
        />
      </AccessibleChartCard>

      <AccessibleChartCard
        title="Perbandingan Engagement Rate (%)"
        description="Rata-rata rasio interaksi ((Likes + Comments) / Views × 100%) pada Reels Instagram dan Video TikTok terbaru."
        tableSummaryLabel="Lihat data tabel: Perbandingan Engagement Rate (%)"
        tableHeaders={tableHeaders}
        tableRows={erData.map((row) => ({
          label: row.metric,
          values: [
            `${percentFmt.format(row.valueA)}%`,
            `${percentFmt.format(row.valueB)}%`,
          ],
        }))}
        isEmpty={isErEmpty}
        emptyMessage="Belum ada data Engagement Rate untuk kedua kampus."
      >
        <CompareBarChartPair
          data={erData}
          labelA={campusA.shortName}
          labelB={campusB.shortName}
          unit="percent"
          prefersReducedMotion={prefersReducedMotion}
        />
      </AccessibleChartCard>
    </div>
  );
}
