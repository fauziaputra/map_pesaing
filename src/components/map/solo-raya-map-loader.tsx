"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "@/components/map/map-skeleton";
import type { SoloRayaMapCanvasProps } from "@/components/map/solo-raya-map-canvas";

const SoloRayaMapCanvasDynamic = dynamic(
  () =>
    import("./solo-raya-map-canvas").then((mod) => mod.SoloRayaMapCanvas),
  {
    ssr: false,
    loading: () => <MapSkeleton />,
  },
);

export function SoloRayaMapLoader({
  campuses,
  benchmarkCampus,
  radiusKm,
  selectedCampusId,
  selectionNonce,
  onSelectCampus,
}: SoloRayaMapCanvasProps) {
  return (
    <SoloRayaMapCanvasDynamic
      campuses={campuses}
      benchmarkCampus={benchmarkCampus}
      radiusKm={radiusKm}
      selectedCampusId={selectedCampusId}
      selectionNonce={selectionNonce}
      onSelectCampus={onSelectCampus}
    />
  );
}
