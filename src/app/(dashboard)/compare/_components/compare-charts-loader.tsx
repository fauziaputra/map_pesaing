"use client";

import dynamic from "next/dynamic";
import { ChartSkeleton } from "@/components/charts/chart-skeleton";
import type { CompareChartsProps } from "@/app/(dashboard)/compare/_components/compare-charts";

const DynamicCompareCharts = dynamic<CompareChartsProps>(
  () =>
    import("@/app/(dashboard)/compare/_components/compare-charts").then(
      (mod) => mod.CompareCharts,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <ChartSkeleton title="Perbandingan Followers Lintas Platform" />
        </div>
        <ChartSkeleton title="Perbandingan Rata-rata Views Konten" />
        <ChartSkeleton title="Perbandingan Engagement Rate (%)" />
      </div>
    ),
  },
);

export function CompareChartsLoader(props: CompareChartsProps) {
  return <DynamicCompareCharts {...props} />;
}
