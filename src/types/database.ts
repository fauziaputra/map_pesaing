export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      campus_programs: {
        Row: {
          accreditation: string;
          active_students_latest: number;
          campus_id: string;
          created_at: string;
          degree: string;
          id: string;
          program_cluster: string;
          program_name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          accreditation?: string;
          active_students_latest?: number;
          campus_id: string;
          created_at?: string;
          degree: string;
          id?: string;
          program_cluster: string;
          program_name: string;
          updated_at?: string;
        };
        Update: {
          accreditation?: string;
          active_students_latest?: number;
          campus_id?: string;
          created_at?: string;
          degree?: string;
          id?: string;
          program_cluster?: string;
          program_name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campus_programs_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campus_summary_stats";
            referencedColumns: ["campus_id"];
          },
          {
            foreignKeyName: "campus_programs_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campuses";
            referencedColumns: ["id"];
          },
        ];
      };
      campuses: {
        Row: {
          accreditation: string;
          address: string;
          created_at: string;
          data_updated_at: string;
          distance_from_ubsi_km: number;
          id: string;
          instagram_followers: number;
          instagram_url: string | null;
          institution_type: string;
          is_benchmark: boolean;
          is_sample_data: boolean;
          latitude: number;
          longitude: number;
          name: string;
          regency_city: string;
          short_name: string;
          slug: string;
          tiktok_followers: number;
          tiktok_url: string | null;
          updated_at: string;
          website_url: string | null;
          youtube_followers: number;
          youtube_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          accreditation?: string;
          address?: string;
          created_at?: string;
          data_updated_at?: string;
          distance_from_ubsi_km?: number;
          id?: string;
          instagram_followers?: number;
          instagram_url?: string | null;
          institution_type: string;
          is_benchmark?: boolean;
          is_sample_data?: boolean;
          latitude: number;
          longitude: number;
          name: string;
          regency_city?: string;
          short_name: string;
          slug: string;
          tiktok_followers?: number;
          tiktok_url?: string | null;
          updated_at?: string;
          website_url?: string | null;
          youtube_followers?: number;
          youtube_url?: string | null;
        };
        Update: {
          accreditation?: string;
          address?: string;
          created_at?: string;
          data_updated_at?: string;
          distance_from_ubsi_km?: number;
          id?: string;
          instagram_followers?: number;
          instagram_url?: string | null;
          institution_type?: string;
          is_benchmark?: boolean;
          is_sample_data?: boolean;
          latitude?: number;
          longitude?: number;
          name?: string;
          regency_city?: string;
          short_name?: string;
          slug?: string;
          tiktok_followers?: number;
          tiktok_url?: string | null;
          updated_at?: string;
          website_url?: string | null;
          youtube_followers?: number;
          youtube_url?: string | null;
        };
        Relationships: [];
      };
      markom_insights: {
        Row: {
          campus_id: string;
          content_patterns: string;
          created_at: string;
          id: string;
          recommended_actions: string;
          strengths: string;
          updated_at: string;
          updated_by: string | null;
          weaknesses: string;
        };
        ComputedFields: never;
        Insert: {
          campus_id: string;
          content_patterns?: string;
          created_at?: string;
          id?: string;
          recommended_actions?: string;
          strengths?: string;
          updated_at?: string;
          updated_by?: string | null;
          weaknesses?: string;
        };
        Update: {
          campus_id?: string;
          content_patterns?: string;
          created_at?: string;
          id?: string;
          recommended_actions?: string;
          strengths?: string;
          updated_at?: string;
          updated_by?: string | null;
          weaknesses?: string;
        };
        Relationships: [
          {
            foreignKeyName: "markom_insights_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: true;
            referencedRelation: "campus_summary_stats";
            referencedColumns: ["campus_id"];
          },
          {
            foreignKeyName: "markom_insights_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: true;
            referencedRelation: "campuses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "markom_insights_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          role: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email: string;
          full_name?: string;
          id: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      social_content_metrics: {
        Row: {
          campus_id: string;
          comments: number;
          created_at: string;
          id: string;
          likes: number;
          platform: string;
          post_url: string;
          published_date: string;
          title: string;
          updated_at: string;
          views: number;
        };
        ComputedFields: never;
        Insert: {
          campus_id: string;
          comments?: number;
          created_at?: string;
          id?: string;
          likes?: number;
          platform: string;
          post_url: string;
          published_date: string;
          title: string;
          updated_at?: string;
          views?: number;
        };
        Update: {
          campus_id?: string;
          comments?: number;
          created_at?: string;
          id?: string;
          likes?: number;
          platform?: string;
          post_url?: string;
          published_date?: string;
          title?: string;
          updated_at?: string;
          views?: number;
        };
        Relationships: [
          {
            foreignKeyName: "social_content_metrics_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campus_summary_stats";
            referencedColumns: ["campus_id"];
          },
          {
            foreignKeyName: "social_content_metrics_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campuses";
            referencedColumns: ["id"];
          },
        ];
      };
      student_enrollment_history: {
        Row: {
          academic_period: string;
          campus_id: string;
          created_at: string;
          id: string;
          if_students: number;
          period_year_month: string;
          si_students: number;
          sia_students: number;
          source_label: string;
          total_students: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          academic_period: string;
          campus_id: string;
          created_at?: string;
          id?: string;
          if_students?: number;
          period_year_month: string;
          si_students?: number;
          sia_students?: number;
          source_label?: string;
          total_students?: number;
          updated_at?: string;
        };
        Update: {
          academic_period?: string;
          campus_id?: string;
          created_at?: string;
          id?: string;
          if_students?: number;
          period_year_month?: string;
          si_students?: number;
          sia_students?: number;
          source_label?: string;
          total_students?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "student_enrollment_history_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campus_summary_stats";
            referencedColumns: ["campus_id"];
          },
          {
            foreignKeyName: "student_enrollment_history_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campuses";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      campus_summary_stats: {
        Row: {
          campus_id: string | null;
          ig_reels_avg_er: number | null;
          ig_reels_avg_views: number | null;
          ig_reels_count: number | null;
          ig_reels_max_views: number | null;
          latest_academic_period: string | null;
          latest_period_year_month: string | null;
          latest_total_students: number | null;
          program_clusters: string[] | null;
          program_count: number | null;
          slug: string | null;
          tiktok_avg_er: number | null;
          tiktok_avg_views: number | null;
          tiktok_count: number | null;
          tiktok_max_views: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      social_content_metrics_with_er: {
        Row: {
          campus_id: string | null;
          comments: number | null;
          created_at: string | null;
          engagement_rate: number | null;
          id: string | null;
          likes: number | null;
          platform: string | null;
          post_url: string | null;
          published_date: string | null;
          title: string | null;
          updated_at: string | null;
          views: number | null;
        };
        ComputedFields: never;
        Insert: {
          campus_id?: string | null;
          comments?: number | null;
          created_at?: string | null;
          engagement_rate?: never;
          id?: string | null;
          likes?: number | null;
          platform?: string | null;
          post_url?: string | null;
          published_date?: string | null;
          title?: string | null;
          updated_at?: string | null;
          views?: number | null;
        };
        Update: {
          campus_id?: string | null;
          comments?: number | null;
          created_at?: string | null;
          engagement_rate?: never;
          id?: string | null;
          likes?: number | null;
          platform?: string | null;
          post_url?: string | null;
          published_date?: string | null;
          title?: string | null;
          updated_at?: string | null;
          views?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "social_content_metrics_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campus_summary_stats";
            referencedColumns: ["campus_id"];
          },
          {
            foreignKeyName: "social_content_metrics_campus_id_fkey";
            columns: ["campus_id"];
            isOneToOne: false;
            referencedRelation: "campuses";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;

// Domain union helpers selaras dengan constraint CHECK di PostgreSQL
export type UserRole = "viewer" | "admin";
export type InstitutionType = "PTS" | "PTN";
export type ProgramCluster = "SI" | "SIA" | "Informatika";
export type ProgramDegree = "D3" | "D4" | "S1";
export type SocialPlatform = "instagram_reels" | "tiktok";
