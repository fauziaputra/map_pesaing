import type {
  InstitutionType,
  ProgramCluster,
  ProgramDegree,
} from "@/types/database";

export interface CompareCampusProgram {
  id: string;
  programCluster: ProgramCluster;
  programName: string;
  degree: ProgramDegree;
  accreditation: string;
  activeStudentsLatest: number;
}

export interface CompareCampusItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  institutionType: InstitutionType;
  isBenchmark: boolean;
  accreditation: string;
  address: string;
  regencyCity: string;
  distanceFromUbsiKm: number;
  websiteUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  instagramFollowers: number;
  tiktokFollowers: number;
  youtubeFollowers: number;
  isSampleData: boolean;
  dataUpdatedAt: string;
  dataUpdatedLabel: string;
  programClusters: ProgramCluster[];
  programCount: number;
  programs: CompareCampusProgram[];
  latestTotalStudents: number;
  latestAcademicPeriod: string | null;
  igReelsAvgViews: number;
  igReelsMaxViews: number;
  igReelsAvgEr: number;
  igReelsCount: number;
  tiktokAvgViews: number;
  tiktokMaxViews: number;
  tiktokAvgEr: number;
  tiktokCount: number;
}

export const PROGRAM_CLUSTER_ORDER: readonly ProgramCluster[] = [
  "SI",
  "SIA",
  "Informatika",
];

export const PROGRAM_CLUSTER_LABELS: Record<ProgramCluster, string> = {
  SI: "Sistem Informasi (SI)",
  SIA: "Sistem Informasi Akuntansi (SIA)",
  Informatika: "Informatika",
};

export interface CompareSelectionResolution {
  campusA: CompareCampusItem | null;
  campusB: CompareCampusItem | null;
  wasFallbackApplied: boolean;
}

const integerFormatter = new Intl.NumberFormat("id-ID");
const percentFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const relativePercentFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 1,
});

function normalizeSlug(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Menyelesaikan pasangan Kampus A (basis) dan Kampus B (pembanding) dari query URL
 * `?base=&target=` dengan fallback aman:
 * - Default Kampus A: kampus benchmark (UBSI Surakarta), atau item pertama.
 * - Default Kampus B: kampus sesuai `target` (bila berbeda dari A), atau kompetitor pertama != A.
 */
export function resolveCompareSelection(
  campuses: CompareCampusItem[],
  rawBaseSlug?: string | null,
  rawTargetSlug?: string | null,
): CompareSelectionResolution {
  if (campuses.length === 0) {
    return {
      campusA: null,
      campusB: null,
      wasFallbackApplied: false,
    };
  }

  if (campuses.length === 1) {
    return {
      campusA: campuses[0],
      campusB: null,
      wasFallbackApplied: false,
    };
  }

  const normalizedBase = normalizeSlug(rawBaseSlug);
  const normalizedTarget = normalizeSlug(rawTargetSlug);

  const matchedBase = normalizedBase
    ? campuses.find((campus) => campus.slug.toLowerCase() === normalizedBase)
    : undefined;

  const benchmarkCampus =
    campuses.find((campus) => campus.isBenchmark) ?? campuses[0];

  const campusA = matchedBase ?? benchmarkCampus;
  const baseFallback = normalizedBase !== null && !matchedBase;

  const matchedTarget = normalizedTarget
    ? campuses.find(
        (campus) =>
          campus.slug.toLowerCase() === normalizedTarget &&
          campus.id !== campusA.id,
      )
    : undefined;

  const fallbackTarget =
    campuses.find((campus) => campus.id !== campusA.id) ?? null;

  const campusB = matchedTarget ?? fallbackTarget;
  const targetFallback = normalizedTarget !== null && !matchedTarget;

  return {
    campusA,
    campusB,
    wasFallbackApplied: baseFallback || targetFallback,
  };
}

/**
 * Mengonversi peringkat akreditasi menjadi nilai ordinal untuk perbandingan.
 */
export function getAccreditationRank(
  accreditation: string | null | undefined,
): number {
  if (!accreditation) return 1;
  const normalized = accreditation.trim().toLowerCase();

  if (normalized === "unggul" || normalized === "a") {
    return 4;
  }
  if (normalized === "baik sekali" || normalized === "b") {
    return 3;
  }
  if (normalized === "baik" || normalized === "c") {
    return 2;
  }
  return 1;
}

export type CompareLeader = "A" | "B" | "tie" | "neutral";

export interface CompareGapResult {
  leader: CompareLeader;
  summaryText: string;
  detailText: string | null;
}

export interface CompareHigherIsBetterParams {
  valueA: number;
  valueB: number;
  labelA: string;
  labelB: string;
  unit?: "integer" | "percent" | "program";
  suffix?: string;
}

/**
 * Menghitung selisih eksak dan menentukan kampus dengan nilai lebih tinggi
 * (untuk metrik di mana nilai lebih besar = lebih tinggi).
 */
export function compareHigherIsBetter({
  valueA,
  valueB,
  labelA,
  labelB,
  unit = "integer",
  suffix,
}: CompareHigherIsBetterParams): CompareGapResult {
  const safeA = Number.isFinite(valueA) ? valueA : 0;
  const safeB = Number.isFinite(valueB) ? valueB : 0;
  const diff = Math.abs(safeA - safeB);

  if (diff < 0.005) {
    return {
      leader: "tie",
      summaryText: "Setara",
      detailText: null,
    };
  }

  const isALeader = safeA > safeB;
  const leader: CompareLeader = isALeader ? "A" : "B";
  const winnerLabel = isALeader ? labelA : labelB;
  const lowerValue = isALeader ? safeB : safeA;

  const formattedDiff =
    unit === "percent"
      ? `${percentFormatter.format(diff)}%`
      : integerFormatter.format(Math.round(diff));

  const suffixPart = suffix ? ` ${suffix}` : "";
  const summaryText = `${winnerLabel} +${formattedDiff}${suffixPart}`;

  let detailText: string | null = null;
  if (unit !== "percent" && lowerValue > 0) {
    const relativePercent = (diff / lowerValue) * 100;
    detailText = `+${formattedDiff} (+${relativePercentFormatter.format(relativePercent)}%)`;
  }

  return {
    leader,
    summaryText,
    detailText,
  };
}

export interface CompareAccreditationParams {
  accreditationA: string;
  accreditationB: string;
  labelA: string;
  labelB: string;
}

/**
 * Membandingkan akreditasi secara ordinal (Unggul > Baik Sekali > Baik > lainnya).
 */
export function compareAccreditation({
  accreditationA,
  accreditationB,
  labelA,
  labelB,
}: CompareAccreditationParams): CompareGapResult {
  const rankA = getAccreditationRank(accreditationA);
  const rankB = getAccreditationRank(accreditationB);

  if (rankA === rankB) {
    return {
      leader: "tie",
      summaryText: "Setara",
      detailText: null,
    };
  }

  if (rankA > rankB) {
    return {
      leader: "A",
      summaryText: `${labelA} lebih tinggi (${accreditationA})`,
      detailText: null,
    };
  }

  return {
    leader: "B",
    summaryText: `${labelB} lebih tinggi (${accreditationB})`,
    detailText: null,
  };
}

export interface ClusterProgramGroup {
  cluster: ProgramCluster;
  clusterLabel: string;
  programs: CompareCampusProgram[];
  totalStudents: number;
  highestAccreditation: string | null;
}

/**
 * Mengelompokkan daftar prodi kampus ke dalam 3 klaster baku (SI, SIA, Informatika).
 * Menyimpan seluruh prodi sebagai array agar kampus dengan >1 prodi pada klaster sama
 * (mis. UNS Informatika S1 & D3, TSU SI S1 & D3) tidak saling menimpa.
 */
export function groupProgramsByCluster(
  programs: CompareCampusProgram[],
): Record<ProgramCluster, ClusterProgramGroup> {
  const grouped: Record<ProgramCluster, ClusterProgramGroup> = {
    SI: {
      cluster: "SI",
      clusterLabel: PROGRAM_CLUSTER_LABELS.SI,
      programs: [],
      totalStudents: 0,
      highestAccreditation: null,
    },
    SIA: {
      cluster: "SIA",
      clusterLabel: PROGRAM_CLUSTER_LABELS.SIA,
      programs: [],
      totalStudents: 0,
      highestAccreditation: null,
    },
    Informatika: {
      cluster: "Informatika",
      clusterLabel: PROGRAM_CLUSTER_LABELS.Informatika,
      programs: [],
      totalStudents: 0,
      highestAccreditation: null,
    },
  };

  for (const program of programs) {
    const bucket = grouped[program.programCluster];
    if (!bucket) continue;

    bucket.programs.push(program);
    bucket.totalStudents += program.activeStudentsLatest;

    if (
      bucket.highestAccreditation === null ||
      getAccreditationRank(program.accreditation) >
        getAccreditationRank(bucket.highestAccreditation)
    ) {
      bucket.highestAccreditation = program.accreditation;
    }
  }

  return grouped;
}
