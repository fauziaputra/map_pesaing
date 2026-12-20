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

export function SoloRayaMapLoader(props: SoloRayaMapCanvasProps) {
  return <SoloRayaMapCanvasDynamic {...props} />;
}
