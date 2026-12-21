export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ContentStatus = "draft" | "published" | "archived";
export type ProjectStage = "in_progress" | "completed" | "maintained" | "archived";
export type ProficiencyLabel = "Learning" | "Familiar" | "Working Knowledge" | "Proficient";
export type ExperienceType = "employment" | "internship" | "leadership" | "milestone";
export type ContactMessageStatus = "unread" | "read" | "archived";

type EmptyRelationships = [];

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          id: string;
          auth_user_id: string;
          email: string;
          role: "owner";
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          auth_user_id: string;
          email: string;
          role?: "owner";
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          auth_user_id?: string;
          email?: string;
          role?: "owner";
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: EmptyRelationships;
      };
      media_assets: {
        Row: {
          id: string;
          bucket: "media" | "resumes";
          storage_path: string;
          public_url: string;
          file_name: string;
          mime_type: string;
          file_size: number;
          width: number | null;
          height: number | null;
          alt_text: string;
          uploaded_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          bucket: "media" | "resumes";
          storage_path: string;
          public_url: string;
          file_name: string;
          mime_type: string;
          file_size: number;
          width?: number | null;
          height?: number | null;
          alt_text?: string;
          uploaded_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["media_assets"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      site_profile: {
        Row: {
          id: string;
          singleton: boolean;
          full_name: string;
          display_name: string;
          headline: string;
          short_bio: string;
          about_content_json: Json | null;
          engineering_philosophy: string | null;
          availability_status: string;
          is_available: boolean;
          public_email: string | null;
          location: string | null;
          social_links: Json;
          profile_image_id: string | null;
          resume_asset_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          singleton?: boolean;
          full_name: string;
          display_name: string;
          headline: string;
          short_bio: string;
          about_content_json?: Json | null;
          engineering_philosophy?: string | null;
          availability_status?: string;
          is_available?: boolean;
          public_email?: string | null;
          location?: string | null;
          social_links?: Json;
          profile_image_id?: string | null;
          resume_asset_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["site_profile"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      site_settings: {
        Row: {
          id: string;
          key: string;
          value: Json;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value?: Json;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["site_settings"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      project_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["project_categories"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      projects: {
        Row: {
          id: string;
          title: string;
          slug: string;
          short_description: string;
          overview_json: Json | null;
          problem_statement: string | null;
          solution_summary: string | null;
          architecture_notes: string | null;
          features: Json;
          challenges: string | null;
          lessons_learned: string | null;
          category_id: string | null;
          cover_image_id: string | null;
          github_url: string | null;
          live_url: string | null;
          project_stage: ProjectStage;
          status: ContentStatus;
          is_featured: boolean;
          sort_order: number;
          seo_title: string | null;
          seo_description: string | null;
          og_image_id: string | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          short_description: string;
          overview_json?: Json | null;
          problem_statement?: string | null;
          solution_summary?: string | null;
          architecture_notes?: string | null;
          features?: Json;
          challenges?: string | null;
          lessons_learned?: string | null;
          category_id?: string | null;
          cover_image_id?: string | null;
          github_url?: string | null;
          live_url?: string | null;
          project_stage?: ProjectStage;
          status?: ContentStatus;
          is_featured?: boolean;
          sort_order?: number;
          seo_title?: string | null;
          seo_description?: string | null;
          og_image_id?: string | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      project_images: {
        Row: {
          id: string;
          project_id: string;
          media_asset_id: string;
          caption: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          media_asset_id: string;
          caption?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["project_images"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      technologies: {
        Row: {
          id: string;
          name: string;
          slug: string;
          category: string | null;
          icon_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          category?: string | null;
          icon_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["technologies"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      project_technologies: {
        Row: {
          project_id: string;
          technology_id: string;
        };
        Insert: {
          project_id: string;
          technology_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["project_technologies"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      posts: {
        Row: {
          id: string;
          title: string;
          slug: string;
          excerpt: string;
          content_json: Json;
          category_id: string | null;
          cover_image_id: string | null;
          status: ContentStatus;
          is_featured: boolean;
          reading_time_minutes: number;
          seo_title: string | null;
          seo_description: string | null;
          og_image_id: string | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          excerpt: string;
          content_json?: Json;
          category_id?: string | null;
          cover_image_id?: string | null;
          status?: ContentStatus;
          is_featured?: boolean;
          reading_time_minutes?: number;
          seo_title?: string | null;
          seo_description?: string | null;
          og_image_id?: string | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["posts"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      tags: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tags"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      post_tags: {
        Row: {
          post_id: string;
          tag_id: string;
        };
        Insert: {
          post_id: string;
          tag_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["post_tags"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      skill_groups: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["skill_groups"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      skills: {
        Row: {
          id: string;
          group_id: string;
          name: string;
          proficiency_label: ProficiencyLabel;
          is_featured: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          name: string;
          proficiency_label: ProficiencyLabel;
          is_featured?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["skills"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      experiences: {
        Row: {
          id: string;
          organization: string;
          role_title: string;
          type: ExperienceType;
          location: string | null;
          display_period: string | null;
          start_date: string | null;
          end_date: string | null;
          is_current: boolean;
          summary: string;
          highlights: Json;
          is_published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization: string;
          role_title: string;
          type: ExperienceType;
          location?: string | null;
          display_period?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          is_current?: boolean;
          summary: string;
          highlights?: Json;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["experiences"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      education: {
        Row: {
          id: string;
          institution: string;
          degree: string;
          field_of_study: string | null;
          location: string | null;
          display_period: string | null;
          start_date: string | null;
          end_date: string | null;
          summary: string | null;
          is_published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          institution: string;
          degree: string;
          field_of_study?: string | null;
          location?: string | null;
          display_period?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          summary?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["education"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      certifications: {
        Row: {
          id: string;
          title: string;
          issuer: string;
          display_period: string | null;
          issue_date: string | null;
          credential_id: string | null;
          credential_url: string | null;
          is_published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          issuer: string;
          display_period?: string | null;
          issue_date?: string | null;
          credential_id?: string | null;
          credential_url?: string | null;
          is_published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["certifications"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
      contact_messages: {
        Row: {
          id: string;
          sender_name: string;
          sender_email: string;
          subject: string;
          message: string;
          status: ContactMessageStatus;
          ip_hash: string | null;
          user_agent: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sender_name: string;
          sender_email: string;
          subject: string;
          message: string;
          status?: ContactMessageStatus;
          ip_hash?: string | null;
          user_agent?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["contact_messages"]["Insert"]>;
        Relationships: EmptyRelationships;
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_contact_rate_limited: {
        Args: {
          p_ip_hash: string;
          p_window_minutes?: number;
          p_max_count?: number;
        };
        Returns: boolean;
      };
    };
    Enums: {
      content_status: ContentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}