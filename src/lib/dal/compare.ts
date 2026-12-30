import "server-only";
import { cache } from "react";
import type {
  CompareCampusItem,
  CompareCampusProgram,
} from "@/lib/compare/metrics";
import { sanitizeHttpUrl } from "@/lib/security/url";
import { createClient } from "@/lib/supabase/server";
import { formatJakartaTimestamp } from "@/lib/utils/temporal";
import type {
  ProgramCluster,
  ProgramDegree,
  Tables,
} from "@/types/database";

const VALID_PROGRAM_CLUSTERS = new Set<string>(["SI", "SIA", "Informatika"]);
const VALID_PROGRAM_DEGREES = new Set<string>(["D3", "D4", "S1"]);
const DB_UNAVAILABLE_MESSAGE =
  "Koneksi ke database sedang tidak tersedia. Pastikan layanan Supabase aktif lalu muat ulang halaman.";

function isProgramCluster(value: string): value is ProgramCluster {
  return VALID_PROGRAM_CLUSTERS.has(value);
}

function isProgramDegree(value: string): value is ProgramDegree {
  return VALID_PROGRAM_DEGREES.has(value);
}

export type CompareCampusesResult =
  | { ok: true; campuses: CompareCampusItem[] }
  | { ok: false; errorMessage: string };

/**
 * Mengambil seluruh data kampus, ringkasan statistik SQL view, dan breakdown prodi irisan
 * secara paralel untuk fitur perbandingan head-to-head (/compare).
 * Tidak memakai PostgREST join ke campus_summary_stats karena view tidak memiliki FK formal.
 */
export const getComparableCampuses = cache(
  async (): Promise<CompareCampusesResult> => {
    try {
      const supabase = await createClient();

      const [campusesResult, statsResult, programsResult] = await Promise.all([
        supabase
          .from("campuses")
          .select("*")
          .order("is_benchmark", { ascending: false })
          .order("distance_from_ubsi_km", { ascending: true }),
        supabase.from("campus_summary_stats").select("*"),
        supabase
          .from("campus_programs")
          .select("*")
          .order("program_cluster", { ascending: true })
          .order("degree", { ascending: true })
          .order("program_name", { ascending: true }),
      ]);

      if (
        campusesResult.error ||
        statsResult.error ||
        programsResult.error
      ) {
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

      const programsByCampusId = new Map<string, CompareCampusProgram[]>();
      for (const row of programsResult.data ?? []) {
        if (
          !isProgramCluster(row.program_cluster) ||
          !isProgramDegree(row.degree)
        ) {
          continue;
        }

        const list = programsByCampusId.get(row.campus_id) ?? [];
        list.push({
          id: row.id,
          programCluster: row.program_cluster,
          programName: row.program_name,
          degree: row.degree,
          accreditation: row.accreditation,
          activeStudentsLatest: Number(row.active_students_latest ?? 0),
        });
        programsByCampusId.set(row.campus_id, list);
      }

      const campuses: CompareCampusItem[] = await Promise.all(
        (campusesResult.data ?? []).map(async (campus) => {
          const stats = statsByCampusId.get(campus.id);
          const programs = programsByCampusId.get(campus.id) ?? [];
          const programClusters = (stats?.program_clusters ?? []).filter(
            isProgramCluster,
          );
          const dataUpdatedLabel = await formatJakartaTimestamp(
            campus.data_updated_at,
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
            distanceFromUbsiKm: Number(campus.distance_from_ubsi_km ?? 0),
            websiteUrl: sanitizeHttpUrl(campus.website_url),
            instagramUrl: sanitizeHttpUrl(campus.instagram_url),
            tiktokUrl: sanitizeHttpUrl(campus.tiktok_url),
            youtubeUrl: sanitizeHttpUrl(campus.youtube_url),
            instagramFollowers: Number(campus.instagram_followers ?? 0),
            tiktokFollowers: Number(campus.tiktok_followers ?? 0),
            youtubeFollowers: Number(campus.youtube_followers ?? 0),
            isSampleData: campus.is_sample_data,
            dataUpdatedAt: campus.data_updated_at,
            dataUpdatedLabel,
            programClusters,
            programCount: Number(stats?.program_count ?? programs.length),
            programs,
            latestTotalStudents: Number(stats?.latest_total_students ?? 0),
            latestAcademicPeriod: stats?.latest_academic_period ?? null,
            igReelsAvgViews: Number(stats?.ig_reels_avg_views ?? 0),
            igReelsMaxViews: Number(stats?.ig_reels_max_views ?? 0),
            igReelsAvgEr: Number(stats?.ig_reels_avg_er ?? 0),
            igReelsCount: Number(stats?.ig_reels_count ?? 0),
            tiktokAvgViews: Number(stats?.tiktok_avg_views ?? 0),
            tiktokMaxViews: Number(stats?.tiktok_max_views ?? 0),
            tiktokAvgEr: Number(stats?.tiktok_avg_er ?? 0),
            tiktokCount: Number(stats?.tiktok_count ?? 0),
          };
        }),
      );

      return { ok: true, campuses };
    } catch {
      return {
        ok: false,
        errorMessage: DB_UNAVAILABLE_MESSAGE,
      };
    }
  },
);
