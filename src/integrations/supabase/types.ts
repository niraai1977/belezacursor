export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      company_profiles: {
        Row: {
          address_city: string | null
          address_complement: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          address_zip: string | null
          cnpj: string | null
          commercial_phone: string | null
          company_name: string
          created_at: string
          id: string
          is_verified: boolean | null
          logo_url: string | null
          responsible_name: string
          responsible_phone: string | null
          segment: string | null
          trade_name: string | null
          updated_at: string
          user_id: string
          website_url: string | null
        }
        Insert: {
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zip?: string | null
          cnpj?: string | null
          commercial_phone?: string | null
          company_name: string
          created_at?: string
          id?: string
          is_verified?: boolean | null
          logo_url?: string | null
          responsible_name: string
          responsible_phone?: string | null
          segment?: string | null
          trade_name?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zip?: string | null
          cnpj?: string | null
          commercial_phone?: string | null
          company_name?: string
          created_at?: string
          id?: string
          is_verified?: boolean | null
          logo_url?: string | null
          responsible_name?: string
          responsible_phone?: string | null
          segment?: string | null
          trade_name?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: []
      }
      course_modules: {
        Row: {
          course_id: string
          cover_url: string | null
          created_at: string
          description: string | null
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          course_id: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_avg_ratings"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "top_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_views: {
        Row: {
          course_id: string
          duration_seconds: number | null
          id: string
          user_id: string | null
          viewed_at: string
        }
        Insert: {
          course_id: string
          duration_seconds?: number | null
          id?: string
          user_id?: string | null
          viewed_at?: string
        }
        Update: {
          course_id?: string
          duration_seconds?: number | null
          id?: string
          user_id?: string | null
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_views_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_avg_ratings"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "course_views_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_views_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "top_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          category: string
          cover_url: string | null
          created_at: string
          creator_id: string
          description: string | null
          id: string
          level: string
          objectives: string[] | null
          preview_url: string | null
          price: number | null
          published_at: string | null
          purchase_url: string | null
          requirements: string[] | null
          status: string
          tags: string[] | null
          tenant_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          cover_url?: string | null
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          level: string
          objectives?: string[] | null
          preview_url?: string | null
          price?: number | null
          published_at?: string | null
          purchase_url?: string | null
          requirements?: string[] | null
          status?: string
          tags?: string[] | null
          tenant_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          cover_url?: string | null
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          level?: string
          objectives?: string[] | null
          preview_url?: string | null
          price?: number | null
          published_at?: string | null
          purchase_url?: string | null
          requirements?: string[] | null
          status?: string
          tags?: string[] | null
          tenant_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_profiles: {
        Row: {
          bio: string | null
          certifications: string[] | null
          cpf: string | null
          created_at: string
          experience_description: string | null
          experience_years: number | null
          full_name: string
          id: string
          instagram_url: string | null
          is_verified: boolean | null
          phone: string | null
          portfolio_urls: string[] | null
          specialties: string[] | null
          updated_at: string
          user_id: string
          website_url: string | null
          youtube_url: string | null
        }
        Insert: {
          bio?: string | null
          certifications?: string[] | null
          cpf?: string | null
          created_at?: string
          experience_description?: string | null
          experience_years?: number | null
          full_name: string
          id?: string
          instagram_url?: string | null
          is_verified?: boolean | null
          phone?: string | null
          portfolio_urls?: string[] | null
          specialties?: string[] | null
          updated_at?: string
          user_id: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          bio?: string | null
          certifications?: string[] | null
          cpf?: string | null
          created_at?: string
          experience_description?: string | null
          experience_years?: number | null
          full_name?: string
          id?: string
          instagram_url?: string | null
          is_verified?: boolean | null
          phone?: string | null
          portfolio_urls?: string[] | null
          specialties?: string[] | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          course_id: string
          enrolled_at: string
          id: string
          last_watched_at: string | null
          progress_percent: number
          user_id: string
        }
        Insert: {
          course_id: string
          enrolled_at?: string
          id?: string
          last_watched_at?: string | null
          progress_percent?: number
          user_id: string
        }
        Update: {
          course_id?: string
          enrolled_at?: string
          id?: string
          last_watched_at?: string | null
          progress_percent?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_avg_ratings"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "top_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          event_id: string
          id: string
          registered_at: string
          user_id: string
        }
        Insert: {
          event_id: string
          id?: string
          registered_at?: string
          user_id: string
        }
        Update: {
          event_id?: string
          id?: string
          registered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          cover_url: string | null
          created_at: string
          creator_id: string
          description: string | null
          duration_minutes: number | null
          event_type: string
          event_url: string | null
          id: string
          max_attendees: number | null
          price: number | null
          scheduled_at: string
          status: string
          tenant_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          cover_url?: string | null
          created_at?: string
          creator_id: string
          description?: string | null
          duration_minutes?: number | null
          event_type: string
          event_url?: string | null
          id?: string
          max_attendees?: number | null
          price?: number | null
          scheduled_at: string
          status?: string
          tenant_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          creator_id?: string
          description?: string | null
          duration_minutes?: number | null
          event_type?: string
          event_url?: string | null
          id?: string
          max_attendees?: number | null
          price?: number | null
          scheduled_at?: string
          status?: string
          tenant_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_questions: {
        Row: {
          answer: string | null
          answered_at: string | null
          answered_by: string | null
          created_at: string
          id: string
          lesson_id: string
          question: string
          updated_at: string
          user_id: string
        }
        Insert: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          question: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          question?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_questions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          lesson_id: string
          rating: number
          updated_at: string
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          rating: number
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          rating?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_ratings_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          duration_seconds: number | null
          id: string
          module_id: string | null
          panda_video_id: string | null
          sort_order: number
          status: string
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_filename: string | null
          video_provider: string | null
          video_size: number | null
          video_url: string | null
        }
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          module_id?: string | null
          panda_video_id?: string | null
          sort_order?: number
          status?: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_filename?: string | null
          video_provider?: string | null
          video_size?: number | null
          video_url?: string | null
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          module_id?: string | null
          panda_video_id?: string | null
          sort_order?: number
          status?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_filename?: string | null
          video_provider?: string | null
          video_size?: number | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "course_avg_ratings"
            referencedColumns: ["course_id"]
          },
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "top_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_availability: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean
          mentor_id: string
          start_time: string
        }
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_active?: boolean
          mentor_id: string
          start_time: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean
          mentor_id?: string
          start_time?: string
        }
        Relationships: []
      }
      mentorship_purchases: {
        Row: {
          id: string
          mentorship_id: string
          purchased_at: string
          status: string
          user_id: string
        }
        Insert: {
          id?: string
          mentorship_id: string
          purchased_at?: string
          status?: string
          user_id: string
        }
        Update: {
          id?: string
          mentorship_id?: string
          purchased_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentorship_purchases_mentorship_id_fkey"
            columns: ["mentorship_id"]
            isOneToOne: false
            referencedRelation: "mentorships"
            referencedColumns: ["id"]
          },
        ]
      }
      mentorships: {
        Row: {
          category: string
          cover_url: string | null
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          max_students: number | null
          mentor_id: string
          price: number
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          max_students?: number | null
          mentor_id: string
          price?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          max_students?: number | null
          mentor_id?: string
          price?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      platform_docs: {
        Row: {
          completed_at: string | null
          created_by: string | null
          description: string | null
          id: string
          requested_at: string
          status: string
          title: string
          type: string
          version: string
        }
        Insert: {
          completed_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          requested_at?: string
          status?: string
          title: string
          type?: string
          version: string
        }
        Update: {
          completed_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          requested_at?: string
          status?: string
          title?: string
          type?: string
          version?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          brand: string | null
          category: string
          company_id: string
          cover_url: string | null
          created_at: string
          description: string | null
          discount: number | null
          id: string
          is_new: boolean | null
          original_price: number | null
          price: number
          rating: number | null
          status: string
          stock: number | null
          title: string
          updated_at: string
        }
        Insert: {
          brand?: string | null
          category?: string
          company_id: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          discount?: number | null
          id?: string
          is_new?: boolean | null
          original_price?: number | null
          price?: number
          rating?: number | null
          status?: string
          stock?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          brand?: string | null
          category?: string
          company_id?: string
          cover_url?: string | null
          created_at?: string
          description?: string | null
          discount?: number | null
          id?: string
          is_new?: boolean | null
          original_price?: number | null
          price?: number
          rating?: number | null
          status?: string
          stock?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          autoplay: boolean | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          id: string
          language: string | null
          notifications_email: boolean | null
          notifications_newsletter: boolean | null
          notifications_push: boolean | null
          phone: string | null
          public_profile: boolean | null
          save_history: boolean | null
          theme: string | null
          updated_at: string
          user_id: string
          video_quality: string | null
        }
        Insert: {
          autoplay?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          language?: string | null
          notifications_email?: boolean | null
          notifications_newsletter?: boolean | null
          notifications_push?: boolean | null
          phone?: string | null
          public_profile?: boolean | null
          save_history?: boolean | null
          theme?: string | null
          updated_at?: string
          user_id: string
          video_quality?: string | null
        }
        Update: {
          autoplay?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          language?: string | null
          notifications_email?: boolean | null
          notifications_newsletter?: boolean | null
          notifications_push?: boolean | null
          phone?: string | null
          public_profile?: boolean | null
          save_history?: boolean | null
          theme?: string | null
          updated_at?: string
          user_id?: string
          video_quality?: string | null
        }
        Relationships: []
      }
      tenant_members: {
        Row: {
          id: string
          is_active: boolean
          joined_at: string
          tenant_id: string
          user_id: string
        }
        Insert: {
          id?: string
          is_active?: boolean
          joined_at?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          id?: string
          is_active?: boolean
          joined_at?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          accent_color: string | null
          created_at: string
          features: Json
          id: string
          logo_url: string | null
          name: string
          owner_id: string
          plan: Database["public"]["Enums"]["tenant_plan"]
          primary_color: string | null
          secondary_color: string | null
          settings: Json
          slug: string
          status: Database["public"]["Enums"]["tenant_status"]
          updated_at: string
        }
        Insert: {
          accent_color?: string | null
          created_at?: string
          features?: Json
          id?: string
          logo_url?: string | null
          name: string
          owner_id: string
          plan?: Database["public"]["Enums"]["tenant_plan"]
          primary_color?: string | null
          secondary_color?: string | null
          settings?: Json
          slug: string
          status?: Database["public"]["Enums"]["tenant_status"]
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          created_at?: string
          features?: Json
          id?: string
          logo_url?: string | null
          name?: string
          owner_id?: string
          plan?: Database["public"]["Enums"]["tenant_plan"]
          primary_color?: string | null
          secondary_color?: string | null
          settings?: Json
          slug?: string
          status?: Database["public"]["Enums"]["tenant_status"]
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          granted_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_subscriptions: {
        Row: {
          id: string
          plan: string
          started_at: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          plan: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          plan?: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_provider_settings: {
        Row: {
          config: Json
          configured_by: string
          created_at: string
          id: string
          is_enabled: boolean
          provider: string
          tenant_id: string | null
          updated_at: string
        }
        Insert: {
          config?: Json
          configured_by: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          provider?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          config?: Json
          configured_by?: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          provider?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_provider_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      course_avg_ratings: {
        Row: {
          avg_rating: number | null
          course_id: string | null
          total_ratings: number | null
        }
        Relationships: []
      }
      public_company_profiles: {
        Row: {
          company_name: string | null
          created_at: string | null
          id: string | null
          is_verified: boolean | null
          logo_url: string | null
          segment: string | null
          trade_name: string | null
          user_id: string | null
          website_url: string | null
        }
        Insert: {
          company_name?: string | null
          created_at?: string | null
          id?: string | null
          is_verified?: boolean | null
          logo_url?: string | null
          segment?: string | null
          trade_name?: string | null
          user_id?: string | null
          website_url?: string | null
        }
        Update: {
          company_name?: string | null
          created_at?: string | null
          id?: string | null
          is_verified?: boolean | null
          logo_url?: string | null
          segment?: string | null
          trade_name?: string | null
          user_id?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      public_creator_profiles: {
        Row: {
          bio: string | null
          certifications: string[] | null
          created_at: string | null
          experience_description: string | null
          experience_years: number | null
          full_name: string | null
          id: string | null
          instagram_url: string | null
          is_verified: boolean | null
          portfolio_urls: string[] | null
          specialties: string[] | null
          user_id: string | null
          website_url: string | null
          youtube_url: string | null
        }
        Insert: {
          bio?: string | null
          certifications?: string[] | null
          created_at?: string | null
          experience_description?: string | null
          experience_years?: number | null
          full_name?: string | null
          id?: string | null
          instagram_url?: string | null
          is_verified?: boolean | null
          portfolio_urls?: string[] | null
          specialties?: string[] | null
          user_id?: string | null
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          bio?: string | null
          certifications?: string[] | null
          created_at?: string | null
          experience_description?: string | null
          experience_years?: number | null
          full_name?: string | null
          id?: string | null
          instagram_url?: string | null
          is_verified?: boolean | null
          portfolio_urls?: string[] | null
          specialties?: string[] | null
          user_id?: string | null
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          display_name: string | null
          id: string | null
          language: string | null
          public_profile: boolean | null
          user_id: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          language?: string | null
          public_profile?: boolean | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string | null
          language?: string | null
          public_profile?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      top_courses: {
        Row: {
          category: string | null
          cover_url: string | null
          creator_id: string | null
          description: string | null
          id: string | null
          level: string | null
          preview_url: string | null
          price: number | null
          title: string | null
          view_count: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_user_roles: {
        Args: { _user_id: string }
        Returns: {
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_tenant_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _tenant_id: string
          _user_id: string
        }
        Returns: boolean
      }
      is_global_admin: { Args: { _user_id: string }; Returns: boolean }
      is_tenant_member: {
        Args: { _tenant_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "developer_admin"
        | "tenant_admin"
        | "collaborator"
        | "company"
        | "subscriber"
      tenant_plan: "free" | "starter" | "professional" | "enterprise"
      tenant_status: "active" | "inactive" | "suspended" | "pending"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "developer_admin",
        "tenant_admin",
        "collaborator",
        "company",
        "subscriber",
      ],
      tenant_plan: ["free", "starter", "professional", "enterprise"],
      tenant_status: ["active", "inactive", "suspended", "pending"],
    },
  },
} as const
