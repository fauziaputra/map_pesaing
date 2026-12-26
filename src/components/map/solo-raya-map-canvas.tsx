"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Marker as LeafletMarker } from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import { CampusPopupContent } from "@/components/map/campus-popup-content";
import { getCampusMarkerIcon } from "@/components/map/map-icons";
import type { RadiusKm } from "@/components/map/map-control-panel";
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
const SELECTED_CAMPUS_ZOOM = 14;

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

interface MapViewportControllerProps {
  campuses: MapCampusItem[];
  selectedCampusId: string | null;
  selectionNonce: number;
  markerRefs: React.RefObject<Map<string, LeafletMarker>>;
}

function MapViewportController({
  campuses,
  selectedCampusId,
  selectionNonce,
  markerRefs,
}: MapViewportControllerProps) {
  const map = useMap();

  // Pastikan ukuran kanvas peta selalu sinkron saat container berubah (mis. resize layar)
  useEffect(() => {
    const container = map.getContainer();
    if (typeof ResizeObserver === "undefined" || !container) {
      return;
    }

    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [map]);

  // Pusatkan peta & buka pop-up marker saat pengguna memilih kampus dari daftar
  useEffect(() => {
    if (!selectedCampusId || selectionNonce === 0) {
      return;
    }

    const targetCampus = campuses.find(
      (campus) => campus.id === selectedCampusId,
    );
    if (!targetCampus) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    map.flyTo(
      [targetCampus.latitude, targetCampus.longitude],
      SELECTED_CAMPUS_ZOOM,
      {
        animate: !prefersReducedMotion,
        duration: 0.5,
      },
    );

    const marker = markerRefs.current?.get(targetCampus.id);
    if (marker) {
      marker.openPopup();
    }
  }, [campuses, map, markerRefs, selectedCampusId, selectionNonce]);

  return null;
}

export interface SoloRayaMapCanvasProps {
  campuses: MapCampusItem[];
  benchmarkCampus?: MapCampusItem | null;
  radiusKm?: RadiusKm;
  selectedCampusId?: string | null;
  selectionNonce?: number;
  onSelectCampus?: (campusId: string) => void;
}

export function SoloRayaMapCanvas({
  campuses,
  benchmarkCampus = null,
  radiusKm = 0,
  selectedCampusId = null,
  selectionNonce = 0,
  onSelectCampus,
}: SoloRayaMapCanvasProps) {
  const markerRefs = useRef<Map<string, LeafletMarker>>(new Map());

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
  const resolvedBenchmark =
    benchmarkCampus ?? campuses.find((campus) => campus.isBenchmark) ?? null;
  const center: [number, number] = resolvedBenchmark
    ? [resolvedBenchmark.latitude, resolvedBenchmark.longitude]
    : DEFAULT_MAP_CENTER;

  const circleColor = effectiveTheme === "dark" ? "#78a9ff" : "#123b8a";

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

      <MapViewportController
        campuses={campuses}
        selectedCampusId={selectedCampusId}
        selectionNonce={selectionNonce}
        markerRefs={markerRefs}
      />

      {radiusKm > 0 && resolvedBenchmark ? (
        <Circle
          center={[resolvedBenchmark.latitude, resolvedBenchmark.longitude]}
          radius={radiusKm * 1000}
          pathOptions={{
            color: circleColor,
            fillColor: circleColor,
            fillOpacity: 0.1,
            weight: 2,
            dashArray: "6 6",
          }}
        >
          <Tooltip direction="center" sticky>
            Radius {radiusKm} km dari {resolvedBenchmark.shortName}
          </Tooltip>
        </Circle>
      ) : null}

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
          ref={(instance) => {
            if (instance) {
              markerRefs.current.set(campus.id, instance);
            } else {
              markerRefs.current.delete(campus.id);
            }
          }}
          eventHandlers={{
            click: () => {
              onSelectCampus?.(campus.id);
            },
          }}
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
