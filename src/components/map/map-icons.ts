import L from "leaflet";
import type { MapCampusItem } from "@/lib/dal/campuses";

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// Ikon SVG statis konstan tanpa interpolasi data database (aman dari XSS & Trusted Types).
const UBSI_BENCHMARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="38" height="46" viewBox="0 0 38 46" fill="none">
  <path d="M19 2C9.611 2 2 9.611 2 19c0 11.75 17 25 17 25s17-13.25 17-25C36 9.611 28.389 2 19 2Z" fill="#123b8a" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M19 10.5l2.31 4.68 5.17.75-3.74 3.65.88 5.15L19 22.3l-4.62 2.43.88-5.15-3.74-3.65 5.17-.75L19 10.5Z" fill="#ffffff"/>
</svg>`;

const PTN_COMPETITOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38" fill="none">
  <path d="M15 2C7.82 2 2 7.82 2 15c0 9.25 13 21 13 21s13-11.75 13-21C28 7.82 22.18 2 15 2Z" fill="#0f766e" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="15" cy="14.5" r="6" stroke="#ffffff" stroke-width="2"/>
  <circle cx="15" cy="14.5" r="2.4" fill="#ffffff"/>
</svg>`;

const PTS_COMPETITOR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36" fill="none">
  <path d="M14 2C7.373 2 2 7.373 2 14c0 8.5 12 20 12 20s12-11.5 12-20C26 7.373 20.627 2 14 2Z" fill="#b45309" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="14" cy="13.5" r="4.2" fill="#ffffff"/>
</svg>`;

export const ubsiBenchmarkIcon = L.icon({
  iconUrl: svgToDataUri(UBSI_BENCHMARK_SVG),
  iconSize: [38, 46],
  iconAnchor: [19, 44],
  popupAnchor: [0, -39],
  tooltipAnchor: [0, -42],
});

export const ptnCompetitorIcon = L.icon({
  iconUrl: svgToDataUri(PTN_COMPETITOR_SVG),
  iconSize: [30, 38],
  iconAnchor: [15, 36],
  popupAnchor: [0, -32],
  tooltipAnchor: [0, -34],
});

export const ptsCompetitorIcon = L.icon({
  iconUrl: svgToDataUri(PTS_COMPETITOR_SVG),
  iconSize: [28, 36],
  iconAnchor: [14, 34],
  popupAnchor: [0, -30],
  tooltipAnchor: [0, -32],
});

export function getCampusMarkerIcon(
  campus: Pick<MapCampusItem, "isBenchmark" | "institutionType">,
): L.Icon {
  if (campus.isBenchmark) {
    return ubsiBenchmarkIcon;
  }
  if (campus.institutionType === "PTN") {
    return ptnCompetitorIcon;
  }
  return ptsCompetitorIcon;
}
