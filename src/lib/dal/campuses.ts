import "server-only";
import { cache } from "react";
import { sanitizeHttpUrl } from "@/lib/security/url";
import { createClient } from "@/lib/supabase/server";
import type {
  InstitutionType,
  ProgramCluster,
  Tables,
} from "@/types/database";

const VALID_PROGRAM_CLUSTERS = new Set<string>(["SI", "SIA", "Informatika"]);
const DB_UNAVAILABLE_MESSAGE =
  "Koneksi ke database sedang tidak tersedia. Pastikan layanan Supabase aktif lalu muat ulang halaman.";

function isProgramCluster(value: string): value is ProgramCluster {
  return VALID_PROGRAM_CLUSTERS.has(value);
}

export interface MapCampusItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  institutionType: InstitutionType;
  isBenchmark: boolean;
  accreditation: string;
  address: string;
  regencyCity: string;
  latitude: number;
  longitude: number;
  distanceFromUbsiKm: number;
  websiteUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  youtubeUrl: string | null;
  isSampleData: boolean;
  dataUpdatedAt: string;
  programClusters: ProgramCluster[];
  programCount: number;
  latestTotalStudents: number;
  latestAcademicPeriod: string | null;
  igReelsAvgViews: number;
  igReelsAvgEr: number;
}

export type MapCampusesResult =
  | { ok: true; campuses: MapCampusItem[] }
  | { ok: false; errorMessage: string };

/**
 * Mengambil master data kampus beserta ringkasan KPI dari SQL view secara paralel.
 * Tidak memakai PostgREST join ke campus_summary_stats karena view tidak memiliki FK formal.
 */
export const getMapCampuses = cache(async (): Promise<MapCampusesResult> => {
  try {
    const supabase = await createClient();

    const [campusesResult, statsResult] = await Promise.all([
      supabase
        .from("campuses")
        .select("*")
        .order("is_benchmark", { ascending: false })
        .order("distance_from_ubsi_km", { ascending: true }),
      supabase.from("campus_summary_stats").select("*"),
    ]);

    if (campusesResult.error || statsResult.error) {
      return {
        ok: false,
        errorMessage: DB_UNAVAILABLE_MESSAGE,
      };
    }

    const statsByCampusId = new Map<string, Tables<"campus_summary_stats">>();
    for (const stat of statsResult.data ?? []) {
      if (stat.campus_id) {
        statsByCampusId.set(stat.campus_id, stat);
      }
    }

    const campuses: MapCampusItem[] = (campusesResult.data ?? []).map(
      (campus) => {
        const stats = statsByCampusId.get(campus.id);
        const programClusters = (stats?.program_clusters ?? []).filter(
          isProgramCluster,
        );

        return {
          id: campus.id,
          slug: campus.slug,
          name: campus.name,
          shortName: campus.short_name,
          institutionType: campus.institution_type === "PTN" ? "PTN" : "PTS",
          isBenchmark: campus.is_benchmark,
          accreditation: campus.accreditation,
          address: campus.address,
          regencyCity: campus.regency_city,
          latitude: Number(campus.latitude),
          longitude: Number(campus.longitude),
          distanceFromUbsiKm: Number(campus.distance_from_ubsi_km),
          websiteUrl: sanitizeHttpUrl(campus.website_url),
          instagramUrl: sanitizeHttpUrl(campus.instagram_url),
          tiktokUrl: sanitizeHttpUrl(campus.tiktok_url),
          youtubeUrl: sanitizeHttpUrl(campus.youtube_url),
          isSampleData: campus.is_sample_data,
          dataUpdatedAt: campus.data_updated_at,
          programClusters,
          programCount: Number(stats?.program_count ?? 0),
          latestTotalStudents: Number(stats?.latest_total_students ?? 0),
          latestAcademicPeriod: stats?.latest_academic_period ?? null,
          igReelsAvgViews: Number(stats?.ig_reels_avg_views ?? 0),
          igReelsAvgEr: Number(stats?.ig_reels_avg_er ?? 0),
        };
      },
    );

    return { ok: true, campuses };
  } catch {
    return {
      ok: false,
      errorMessage: DB_UNAVAILABLE_MESSAGE,
    };
  }
});
