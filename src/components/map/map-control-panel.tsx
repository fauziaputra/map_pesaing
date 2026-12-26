"use client";

import { useRef, type FormEvent } from "react";
import {
  Check,
  MapPin,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import type { MapCampusItem } from "@/lib/dal/campuses";
import type { InstitutionType, ProgramCluster } from "@/types/database";

export type InstitutionFilter = "ALL" | InstitutionType;
export type RadiusKm = 0 | 3 | 5 | 10;

const PROGRAM_OPTIONS: { value: ProgramCluster; label: string; fullName: string }[] = [
  { value: "SI", label: "SI", fullName: "Sistem Informasi" },
  { value: "SIA", label: "SIA", fullName: "Sistem Informasi Akuntansi" },
  { value: "Informatika", label: "Informatika", fullName: "Informatika" },
];

const INSTITUTION_OPTIONS: { value: InstitutionFilter; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "PTS", label: "PTS" },
  { value: "PTN", label: "PTN" },
];

const RADIUS_OPTIONS: { value: RadiusKm; label: string }[] = [
  { value: 0, label: "Off" },
  { value: 3, label: "3 km" },
  { value: 5, label: "5 km" },
  { value: 10, label: "10 km" },
];

export interface MapControlPanelProps {
  id: string;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedPrograms: ProgramCluster[];
  onToggleProgram: (cluster: ProgramCluster) => void;
  onClearPrograms: () => void;
  institutionType: InstitutionFilter;
  onInstitutionTypeChange: (value: InstitutionFilter) => void;
  radiusKm: RadiusKm;
  onRadiusKmChange: (value: RadiusKm) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  filteredCampuses: MapCampusItem[];
  totalCampusCount: number;
  selectedCampusId: string | null;
  onSelectCampus: (campusId: string) => void;
  onCloseMobilePanel?: () => void;
  className?: string;
}

export function MapControlPanel({
  id,
  searchQuery,
  onSearchQueryChange,
  selectedPrograms,
  onToggleProgram,
  onClearPrograms,
  institutionType,
  onInstitutionTypeChange,
  radiusKm,
  onRadiusKmChange,
  hasActiveFilters,
  onResetFilters,
  filteredCampuses,
  totalCampusCount,
  selectedCampusId,
  onSelectCampus,
  onCloseMobilePanel,
  className = "",
}: MapControlPanelProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const isAllProgramsSelected = selectedPrograms.length === 0;

  const statusSummary =
    radiusKm > 0
      ? `Menampilkan ${filteredCampuses.length} dari ${totalCampusCount} kampus (radius ${radiusKm} km dari UBSI)`
      : `Menampilkan ${filteredCampuses.length} dari ${totalCampusCount} kampus`;

  return (
    <aside
      id={id}
      aria-label="Filter dan daftar kampus Solo Raya"
      className={`flex h-full flex-col bg-[var(--color-surface)] text-[var(--color-text)] ${className}`}
    >
      {/* Header panel */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-bold leading-snug text-[var(--color-text)]">
            Filter &amp; Daftar Kampus
          </h2>
          <p className="text-xs text-[var(--color-muted)]">
            Wilayah Solo Raya — Benchmark UBSI
          </p>
        </div>

        {onCloseMobilePanel ? (
          <button
            type="button"
            onClick={onCloseMobilePanel}
            aria-label="Tutup panel filter dan daftar kampus"
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)] md:hidden"
          >
            <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tutup</span>
          </button>
        ) : null}
      </div>

      {/* Konten scrollable: Pencarian, Filter, Status, & Daftar Kampus */}
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-3.5">
        {/* 1. Pencarian Nama Kampus */}
        <search>
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-1.5">
            <label
              htmlFor="campus-search"
              className="text-xs font-semibold text-[var(--color-text)]"
            >
              Cari kampus
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="campus-search"
                name="q"
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchQueryChange(event.target.value)}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                placeholder="Contoh: UMS, UNS, Duta Bangsa..."
                className="w-full rounded-lg py-2 pr-3 pl-9 text-sm transition-colors placeholder:text-[var(--color-muted)]"
              />
            </div>
          </form>
        </search>

        {/* 2. Filter Prodi Irisan */}
        <div
          role="group"
          aria-labelledby="filter-prodi-label"
          className="flex flex-col gap-1.5"
        >
          <span
            id="filter-prodi-label"
            className="text-xs font-semibold text-[var(--color-text)]"
          >
            Prodi Irisan
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={isAllProgramsSelected}
              onClick={onClearPrograms}
              className={`map-filter-toggle inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                isAllProgramsSelected
                  ? "border-[var(--color-brand)] bg-[var(--color-brand)] font-semibold text-[var(--color-brand-fg)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
              }`}
            >
              {isAllProgramsSelected ? (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span>Semua</span>
            </button>

            {PROGRAM_OPTIONS.map((option) => {
              const isPressed = selectedPrograms.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isPressed}
                  aria-label={
                    option.label === option.fullName
                      ? option.label
                      : `${option.label} — ${option.fullName}`
                  }
                  onClick={() => onToggleProgram(option.value)}
                  className={`map-filter-toggle inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    isPressed
                      ? "border-[var(--color-brand)] bg-[var(--color-brand)] font-semibold text-[var(--color-brand-fg)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
                  }`}
                >
                  {isPressed ? (
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : null}
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Filter Status Institusi (tanpa <ul>/<li>) */}
        <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
          <legend className="mb-1.5 text-xs font-semibold text-[var(--color-text)]">
            Status Kampus
          </legend>
          <div className="grid grid-cols-3 gap-1.5">
            {INSTITUTION_OPTIONS.map((option) => {
              const inputId = `status-filter-${option.value.toLowerCase()}`;
              const isChecked = institutionType === option.value;
              return (
                <div key={option.value} className="relative flex">
                  <input
                    id={inputId}
                    type="radio"
                    name="institution-type"
                    value={option.value}
                    checked={isChecked}
                    onChange={() => onInstitutionTypeChange(option.value)}
                    className="peer sr-only-input"
                  />
                  <label
                    htmlFor={inputId}
                    className={`map-radio-pill inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition-colors peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--color-brand)] ${
                      isChecked
                        ? "border-[var(--color-brand)] bg-[var(--color-brand-tint)] font-bold text-[var(--color-brand)] underline decoration-2 underline-offset-2"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
                    }`}
                  >
                    {isChecked ? (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span>{option.label}</span>
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        {/* 4. Toggle Radius Jarak dari UBSI (tanpa <ul>/<li>) */}
        <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
          <legend className="mb-1.5 text-xs font-semibold text-[var(--color-text)]">
            Radius Jarak dari UBSI
          </legend>
          <div className="grid grid-cols-4 gap-1.5">
            {RADIUS_OPTIONS.map((option) => {
              const inputId = `radius-filter-${option.value}`;
              const isChecked = radiusKm === option.value;
              return (
                <div key={option.value} className="relative flex">
                  <input
                    id={inputId}
                    type="radio"
                    name="radius-km"
                    value={String(option.value)}
                    checked={isChecked}
                    onChange={() => onRadiusKmChange(option.value)}
                    className="peer sr-only-input"
                  />
                  <label
                    htmlFor={inputId}
                    className={`map-radio-pill inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs transition-colors peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--color-brand)] ${
                      isChecked
                        ? "border-[var(--color-brand)] bg-[var(--color-brand-tint)] font-bold text-[var(--color-brand)] underline decoration-2 underline-offset-2"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]"
                    }`}
                  >
                    {isChecked ? (
                      <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span>{option.label}</span>
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        {/* 5. Ringkasan Status & Reset Filter */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-2">
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="text-xs font-medium text-[var(--color-text)]"
          >
            {statusSummary}
          </p>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--color-brand)] bg-[var(--color-surface)] px-2 py-1 text-xs font-semibold text-[var(--color-brand)] transition-colors hover:bg-[var(--color-brand-tint)]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          ) : null}
        </div>

        {/* 6. Daftar Kampus Aksesibel Keyboard */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">
            Daftar Kampus ({filteredCampuses.length})
          </h3>

          {filteredCampuses.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-center">
              <p className="text-xs font-medium text-[var(--color-text)]">
                Tidak ada kampus yang cocok dengan filter saat ini.
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-brand)] px-3 py-1.5 text-xs font-semibold text-[var(--color-brand-fg)] transition-opacity hover:opacity-90"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              ) : null}
            </div>
          ) : (
            <ul
              role="list"
              aria-label="Hasil filter kampus Solo Raya"
              className="m-0 flex list-none flex-col gap-2 p-0"
            >
              {filteredCampuses.map((campus) => {
                const isSelected = selectedCampusId === campus.id;
                const distanceText = campus.isBenchmark
                  ? "0 km (Pusat)"
                  : `${campus.distanceFromUbsiKm.toFixed(2)} km`;

                return (
                  <li key={campus.id}>
                    <button
                      type="button"
                      onClick={() => onSelectCampus(campus.id)}
                      aria-current={isSelected ? "location" : undefined}
                      className={`campus-list-item flex w-full flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors ${
                        isSelected
                          ? "border-2 border-[var(--color-brand)] bg-[var(--color-brand-tint)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold leading-snug text-[var(--color-text)]">
                          {campus.shortName}
                        </span>

                        <div className="flex shrink-0 flex-wrap items-center gap-1">
                          {campus.isBenchmark ? (
                            <span className="campus-badge inline-flex items-center gap-0.5 rounded-full bg-[var(--color-brand)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-brand-fg)]">
                              <Star className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                              <span>Benchmark</span>
                            </span>
                          ) : null}

                          <span
                            className={`campus-badge inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              campus.institutionType === "PTN"
                                ? "campus-badge-ptn"
                                : "campus-badge-pts"
                            }`}
                          >
                            {campus.institutionType}
                          </span>
                        </div>
                      </div>

                      <p className="line-clamp-1 text-xs text-[var(--color-muted)]">
                        {campus.name}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[var(--color-muted)]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{distanceText}</span>
                        </span>

                        <span className="tabular-nums text-[var(--color-text)]">
                          {campus.programCount} prodi
                          {campus.programClusters.length > 0
                            ? ` (${campus.programClusters.join(", ")})`
                            : ""}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
