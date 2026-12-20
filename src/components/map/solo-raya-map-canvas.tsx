"use client";

import "leaflet/dist/leaflet.css";
import { useSyncExternalStore } from "react";
import { MapContainer, Marker, Popup, TileLayer, Tooltip } from "react-leaflet";
import { CampusPopupContent } from "@/components/map/campus-popup-content";
import { getCampusMarkerIcon } from "@/components/map/map-icons";
import type { MapCampusItem } from "@/lib/dal/campuses";
import {
  getEffectiveTheme,
  readStoredTheme,
  syncThemeMeta,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type EffectiveTheme,
  type ThemePreference,
} from "@/lib/theme";

const DEFAULT_MAP_CENTER: [number, number] = [
  -7.54845208905361, 110.83016643280881,
];
const DEFAULT_MAP_ZOOM = 12;

const CARTO_API_KEY = process.env.NEXT_PUBLIC_CARTO_API_KEY?.trim() ?? "";

function buildCartoTileUrl(theme: EffectiveTheme): string {
  const style = theme === "dark" ? "dark_all" : "light_all";
  const baseUrl = `https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png`;
  return CARTO_API_KEY
    ? `${baseUrl}?key=${encodeURIComponent(CARTO_API_KEY)}`
    : baseUrl;
}

const TILE_LAYER_URLS: Record<EffectiveTheme, string> = {
  light: buildCartoTileUrl("light"),
  dark: buildCartoTileUrl("dark"),
};

const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>';

function subscribeThemePreference(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      syncThemeMeta(readStoredTheme());
      onStoreChange();
    }
  };

  const handleThemeChange = () => {
    onStoreChange();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, handleThemeChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, handleThemeChange);
  };
}

function getThemePreferenceSnapshot(): ThemePreference {
  return readStoredTheme();
}

function getThemePreferenceServerSnapshot(): ThemePreference {
  return "system";
}

function subscribeSystemDark(onStoreChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleChange = () => {
    onStoreChange();
  };

  mediaQuery.addEventListener("change", handleChange);
  return () => {
    mediaQuery.removeEventListener("change", handleChange);
  };
}

function getSystemDarkSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getSystemDarkServerSnapshot(): boolean {
  return false;
}

export interface SoloRayaMapCanvasProps {
  campuses: MapCampusItem[];
  selectedCampusId?: string | null;
  radiusKm?: 0 | 3 | 5 | 10;
}

export function SoloRayaMapCanvas({ campuses }: SoloRayaMapCanvasProps) {
  const preference = useSyncExternalStore(
    subscribeThemePreference,
    getThemePreferenceSnapshot,
    getThemePreferenceServerSnapshot,
  );
  const systemIsDark = useSyncExternalStore(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    getSystemDarkServerSnapshot,
  );

  const effectiveTheme = getEffectiveTheme(preference, systemIsDark);
  const benchmarkCampus = campuses.find((campus) => campus.isBenchmark);
  const center: [number, number] = benchmarkCampus
    ? [benchmarkCampus.latitude, benchmarkCampus.longitude]
    : DEFAULT_MAP_CENTER;

  return (
    <MapContainer
      center={center}
      zoom={DEFAULT_MAP_ZOOM}
      scrollWheelZoom
      className="h-full w-full"
    >
      <TileLayer
        attribution={TILE_ATTRIBUTION}
        url={TILE_LAYER_URLS[effectiveTheme]}
        subdomains="abcd"
        maxZoom={19}
      />

      {campuses.map((campus) => (
        <Marker
          key={campus.id}
          position={[campus.latitude, campus.longitude]}
          icon={getCampusMarkerIcon(campus)}
          alt={
            campus.isBenchmark
              ? `${campus.name} (Titik Benchmark)`
              : campus.name
          }
          zIndexOffset={campus.isBenchmark ? 1000 : 0}
        >
          {campus.isBenchmark ? (
            <Tooltip
              permanent
              direction="top"
              className="ubsi-benchmark-tooltip"
            >
              UBSI Surakarta (Benchmark)
            </Tooltip>
          ) : (
            <Tooltip direction="top">{campus.shortName}</Tooltip>
          )}

          <Popup maxWidth={340} minWidth={260}>
            <CampusPopupContent campus={campus} />
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
