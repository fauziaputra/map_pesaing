"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Radar, SlidersHorizontal } from "lucide-react";
import {
  MapControlPanel,
  type InstitutionFilter,
  type RadiusKm,
} from "@/components/map/map-control-panel";
import { SoloRayaMapLoader } from "@/components/map/solo-raya-map-loader";
import type { MapCampusItem } from "@/lib/dal/campuses";
import { yieldToMain } from "@/lib/utils/yield-to-main";
import type { ProgramCluster } from "@/types/database";

const ASYNC_FILTER_THRESHOLD = 50;
const LONG_TASK_BUDGET_MS = 50;
const CONTROL_PANEL_ID = "map-control-panel";

function matchesCampusFilters(
  campus: MapCampusItem,
  normalizedQuery: string,
  selectedPrograms: ProgramCluster[],
  institutionType: InstitutionFilter,
  radiusKm: RadiusKm,
): boolean {
  if (normalizedQuery.length > 0) {
    const matchesName = campus.name.toLowerCase().includes(normalizedQuery);
    const matchesShortName = campus.shortName
      .toLowerCase()
      .includes(normalizedQuery);
    const matchesCity = campus.regencyCity
      .toLowerCase()
      .includes(normalizedQuery);

    if (!matchesName && !matchesShortName && !matchesCity) {
      return false;
    }
  }

  if (
    institutionType !== "ALL" &&
    campus.institutionType !== institutionType
  ) {
    return false;
  }

  if (selectedPrograms.length > 0) {
    const hasMatchingProgram = campus.programClusters.some((cluster) =>
      selectedPrograms.includes(cluster),
    );
    if (!hasMatchingProgram) {
      return false;
    }
  }

  if (radiusKm > 0) {
    if (!campus.isBenchmark && campus.distanceFromUbsiKm > radiusKm) {
      return false;
    }
  }

  return true;
}

export interface SoloRayaMapShellProps {
  campuses: MapCampusItem[];
}

export function SoloRayaMapShell({ campuses }: SoloRayaMapShellProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPrograms, setSelectedPrograms] = useState<ProgramCluster[]>(
    [],
  );
  const [institutionType, setInstitutionType] =
    useState<InstitutionFilter>("ALL");
  const [radiusKm, setRadiusKm] = useState<RadiusKm>(0);
  const [selectedCampusId, setSelectedCampusId] = useState<string | null>(null);
  const [selectionNonce, setSelectionNonce] = useState(0);
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false);

  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const panelContainerRef = useRef<HTMLDivElement>(null);

  const deferredSearchQuery = useDeferredValue(searchQuery);
  const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

  const benchmarkCampus = useMemo(
    () => campuses.find((campus) => campus.isBenchmark) ?? null,
    [campuses],
  );

  // Penyaringan sinkron untuk dataset <= 50 item agar respons instan tanpa kedip
  const syncFilteredCampuses = useMemo(() => {
    if (campuses.length > ASYNC_FILTER_THRESHOLD) {
      return null;
    }

    return campuses.filter((campus) =>
      matchesCampusFilters(
        campus,
        normalizedQuery,
        selectedPrograms,
        institutionType,
        radiusKm,
      ),
    );
  }, [
    campuses,
    normalizedQuery,
    selectedPrograms,
    institutionType,
    radiusKm,
  ]);

  // Penyaringan terpotong (chunked) dengan yieldToMain() bila dataset > 50 item
  const [asyncFilteredCampuses, setAsyncFilteredCampuses] =
    useState<MapCampusItem[]>(campuses);

  useEffect(() => {
    if (campuses.length <= ASYNC_FILTER_THRESHOLD) {
      return;
    }

    let cancelled = false;

    async function runChunkedFilter() {
      const results: MapCampusItem[] = [];
      let deadline = performance.now() + LONG_TASK_BUDGET_MS;

      for (const campus of campuses) {
        if (cancelled) {
          return;
        }

        if (
          matchesCampusFilters(
            campus,
            normalizedQuery,
            selectedPrograms,
            institutionType,
            radiusKm,
          )
        ) {
          results.push(campus);
        }

        if (performance.now() >= deadline) {
          await yieldToMain();
          deadline = performance.now() + LONG_TASK_BUDGET_MS;
        }
      }

      if (!cancelled) {
        setAsyncFilteredCampuses(results);
      }
    }

    void runChunkedFilter();

    return () => {
      cancelled = true;
    };
  }, [
    campuses,
    normalizedQuery,
    selectedPrograms,
    institutionType,
    radiusKm,
  ]);

  const filteredCampuses = syncFilteredCampuses ?? asyncFilteredCampuses;

  // Aturan Keras #2: Pin UBSI Surakarta selalu tampil sebagai titik pusat saat radius aktif
  const mapCampuses = useMemo(() => {
    if (
      radiusKm > 0 &&
      benchmarkCampus &&
      !filteredCampuses.some((campus) => campus.id === benchmarkCampus.id)
    ) {
      return [benchmarkCampus, ...filteredCampuses];
    }
    return filteredCampuses;
  }, [benchmarkCampus, filteredCampuses, radiusKm]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedPrograms.length > 0 ||
    institutionType !== "ALL" ||
    radiusKm > 0;

  const handleToggleProgram = useCallback((cluster: ProgramCluster) => {
    setSelectedPrograms((prev) =>
      prev.includes(cluster)
        ? prev.filter((item) => item !== cluster)
        : [...prev, cluster],
    );
  }, []);

  const handleClearPrograms = useCallback(() => {
    setSelectedPrograms([]);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedPrograms([]);
    setInstitutionType("ALL");
    setRadiusKm(0);
  }, []);

  const closeMobilePanel = useCallback((restoreFocus = false) => {
    setIsMobilePanelOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        mobileTriggerRef.current?.focus();
      });
    }
  }, []);

  // Pilih kampus dari daftar (keyboard / klik): pusatkan peta + buka pop-up
  const handleSelectCampusFromList = useCallback((campusId: string) => {
    setSelectedCampusId(campusId);
    setSelectionNonce((prev) => prev + 1);
    setIsMobilePanelOpen(false);
  }, []);

  // Klik marker langsung di peta: sinkronkan highlight di daftar tanpa re-flyTo
  const handleSelectCampusFromMap = useCallback((campusId: string) => {
    setSelectedCampusId(campusId);
  }, []);

  // Tutup drawer mobile saat tekan Escape & pindahkan fokus ke dalam panel saat dibuka
  useEffect(() => {
    if (!isMobilePanelOpen) {
      return;
    }

    const focusTarget = panelContainerRef.current?.querySelector<HTMLElement>(
      "input, button",
    );
    focusTarget?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobilePanel(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMobilePanel, isMobilePanelOpen]);

  // Tutup drawer mobile otomatis saat viewport melebar ke desktop (>= 768px)
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMobilePanelOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* Backdrop mobile saat panel terbuka */}
      {isMobilePanelOpen ? (
        <div
          aria-hidden="true"
          onClick={() => closeMobilePanel(true)}
          className="absolute inset-0 z-[1050] bg-slate-950/50 md:hidden"
        />
      ) : null}

      {/* Panel Kontrol: samping permanen di desktop, drawer overlay di mobile */}
      <div
        ref={panelContainerRef}
        className={
          isMobilePanelOpen
            ? "absolute inset-y-0 left-0 z-[1100] block h-full w-[min(92vw,360px)] border-r border-[var(--color-border)] shadow-2xl md:static md:z-auto md:w-[344px] md:shrink-0 md:shadow-none lg:w-[376px]"
            : "hidden h-full md:block md:w-[344px] md:shrink-0 md:border-r md:border-[var(--color-border)] lg:w-[376px]"
        }
      >
        <MapControlPanel
          id={CONTROL_PANEL_ID}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          selectedPrograms={selectedPrograms}
          onToggleProgram={handleToggleProgram}
          onClearPrograms={handleClearPrograms}
          institutionType={institutionType}
          onInstitutionTypeChange={setInstitutionType}
          radiusKm={radiusKm}
          onRadiusKmChange={setRadiusKm}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          filteredCampuses={filteredCampuses}
          totalCampusCount={campuses.length}
          selectedCampusId={selectedCampusId}
          onSelectCampus={handleSelectCampusFromList}
          onCloseMobilePanel={() => closeMobilePanel(true)}
        />
      </div>

      {/* Area Kanvas Peta */}
      <div
        className="relative h-full min-w-0 flex-1"
        inert={isMobilePanelOpen ? true : undefined}
      >
        <SoloRayaMapLoader
          campuses={mapCampuses}
          benchmarkCampus={benchmarkCampus}
          radiusKm={radiusKm}
          selectedCampusId={selectedCampusId}
          selectionNonce={selectionNonce}
          onSelectCampus={handleSelectCampusFromMap}
        />

        {/* Keterangan teks non-warna saat lingkaran radius aktif (WCAG 1.4.1) */}
        {radiusKm > 0 ? (
          <div className="surface-card pointer-events-none absolute top-3 right-3 z-[1000] inline-flex max-w-[calc(100%-4.5rem)] items-center gap-1.5 rounded-lg border border-[var(--color-brand)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text)] shadow-md">
            <Radar
              className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand)]"
              aria-hidden="true"
            />
            <span className="truncate">
              Radius {radiusKm} km dari UBSI ({filteredCampuses.length} kampus)
            </span>
          </div>
        ) : null}

        {/* Tombol kompak buka panel di mobile (tanpa bilah sticky kedua) */}
        <button
          ref={mobileTriggerRef}
          type="button"
          aria-expanded={isMobilePanelOpen}
          aria-controls={CONTROL_PANEL_ID}
          onClick={() => setIsMobilePanelOpen((prev) => !prev)}
          className="absolute bottom-5 left-1/2 z-[1000] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--color-brand-fg)] bg-[var(--color-brand)] px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-[var(--color-brand-fg)] shadow-lg transition-opacity hover:opacity-95 md:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Filter &amp; Daftar Kampus ({filteredCampuses.length})</span>
        </button>
      </div>
    </div>
  );
}
