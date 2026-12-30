"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
  type TooltipValueType,
} from "recharts";
import { AccessibleChartCard } from "@/components/charts/accessible-chart-card";
import type { CompareCampusItem } from "@/lib/compare/metrics";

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
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="lg:col-span-2">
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
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={followersData}
              margin={{ top: 12, right: 12, left: 4, bottom: 8 }}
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
                tickFormatter={(value: number) => compactFmt.format(value)}
              />
              <Tooltip
                cursor={{ fill: "var(--color-surface-subtle)" }}
                content={(props) => (
                  <CompareTooltipContent {...props} unit="integer" />
                )}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Bar
                dataKey="valueA"
                name={campusA.shortName}
                fill="var(--color-brand)"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
                isAnimationActive={!prefersReducedMotion}
              />
              <Bar
                dataKey="valueB"
                name={campusB.shortName}
                fill="var(--color-ptn-border)"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
                isAnimationActive={!prefersReducedMotion}
              />
            </BarChart>
          </ResponsiveContainer>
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
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={viewsData}
            margin={{ top: 12, right: 12, left: 4, bottom: 8 }}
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
              tickFormatter={(value: number) => compactFmt.format(value)}
            />
            <Tooltip
              cursor={{ fill: "var(--color-surface-subtle)" }}
              content={(props) => (
                <CompareTooltipContent {...props} unit="integer" />
              )}
            />
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
            <Bar
              dataKey="valueA"
              name={campusA.shortName}
              fill="var(--color-brand)"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
              isAnimationActive={!prefersReducedMotion}
            />
            <Bar
              dataKey="valueB"
              name={campusB.shortName}
              fill="var(--color-ptn-border)"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
              isAnimationActive={!prefersReducedMotion}
            />
          </BarChart>
        </ResponsiveContainer>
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
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart
            data={erData}
            margin={{ top: 12, right: 12, left: 4, bottom: 8 }}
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
              tickFormatter={(value: number) => `${value}%`}
            />
            <Tooltip
              cursor={{ fill: "var(--color-surface-subtle)" }}
              content={(props) => (
                <CompareTooltipContent {...props} unit="percent" />
              )}
            />
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
            <Bar
              dataKey="valueA"
              name={campusA.shortName}
              fill="var(--color-brand)"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
              isAnimationActive={!prefersReducedMotion}
            />
            <Bar
              dataKey="valueB"
              name={campusB.shortName}
              fill="var(--color-ptn-border)"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
              isAnimationActive={!prefersReducedMotion}
            />
          </BarChart>
        </ResponsiveContainer>
      </AccessibleChartCard>
    </div>
  );
}
