type TableDefinition<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      events: TableDefinition<
        {
          id: string;
          slug: string;
          name: string;
          start_date: string | null;
          end_date: string | null;
          timezone: string;
          meeting_venue: string;
          is_free: boolean;
          created_at: string;
        },
        {
          id?: string;
          slug: string;
          name: string;
          start_date?: string | null;
          end_date?: string | null;
          timezone?: string;
          meeting_venue?: string;
          is_free?: boolean;
          created_at?: string;
        },
        {
          id?: string;
          slug?: string;
          name?: string;
          start_date?: string | null;
          end_date?: string | null;
          timezone?: string;
          meeting_venue?: string;
          is_free?: boolean;
          created_at?: string;
        }
      >;
      registrations: TableDefinition<
        {
          id: string;
          event_id: string;
          idempotency_key: string;
          full_name: string;
          email: string;
          phone: string;
          city: string;
          category: string;
          organisation: string | null;
          social_account: string;
          platforms: string[];
          challenge: string;
          topics: string[];
          achievement: string;
          attendance: string;
          referral: string;
          future_training: string;
          status: "registered" | "cancelled" | "attended";
          registered_at: string;
          updated_at: string;
        },
        {
          id?: string;
          event_id: string;
          idempotency_key: string;
          full_name: string;
          email: string;
          phone: string;
          city: string;
          category: string;
          organisation?: string | null;
          social_account: string;
          platforms?: string[];
          challenge: string;
          topics?: string[];
          achievement: string;
          attendance: string;
          referral: string;
          future_training: string;
          status?: "registered" | "cancelled" | "attended";
          registered_at?: string;
          updated_at?: string;
        },
        {
          id?: string;
          event_id?: string;
          idempotency_key?: string;
          full_name?: string;
          email?: string;
          phone?: string;
          city?: string;
          category?: string;
          organisation?: string | null;
          social_account?: string;
          platforms?: string[];
          challenge?: string;
          topics?: string[];
          achievement?: string;
          attendance?: string;
          referral?: string;
          future_training?: string;
          status?: "registered" | "cancelled" | "attended";
          registered_at?: string;
          updated_at?: string;
        }
      >;
      notification_logs: TableDefinition<
        {
          id: string;
          registration_id: string;
          channel: "email";
          notification_type: string;
          recipient: string;
          provider_message_id: string | null;
          delivery_status: "pending" | "sent" | "failed";
          error_message: string | null;
          attempt_count: number;
          attempted_at: string;
          updated_at: string;
        },
        {
          id?: string;
          registration_id: string;
          channel: "email";
          notification_type: string;
          recipient: string;
          provider_message_id?: string | null;
          delivery_status: "pending" | "sent" | "failed";
          error_message?: string | null;
          attempt_count?: number;
          attempted_at?: string;
          updated_at?: string;
        },
        {
          id?: string;
          registration_id?: string;
          channel?: "email";
          notification_type?: string;
          recipient?: string;
          provider_message_id?: string | null;
          delivery_status?: "pending" | "sent" | "failed";
          error_message?: string | null;
          attempt_count?: number;
          attempted_at?: string;
          updated_at?: string;
        }
      >;
      admin_users: TableDefinition<
        {
          id: string;
          email: string;
          role: "organiser" | "super_admin";
          is_active: boolean;
          created_at: string;
        },
        {
          id: string;
          email: string;
          role?: "organiser" | "super_admin";
          is_active?: boolean;
          created_at?: string;
        },
        {
          id?: string;
          email?: string;
          role?: "organiser" | "super_admin";
          is_active?: boolean;
          created_at?: string;
        }
      >;
      registration_attempts: TableDefinition<
        {
          id: number;
          ip_hash: string;
          attempted_at: string;
        },
        {
          id?: never;
          ip_hash: string;
          attempted_at?: string;
        },
        {
          id?: never;
          ip_hash?: string;
          attempted_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      consume_registration_attempt: {
        Args: { p_ip_hash: string };
        Returns: boolean;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
