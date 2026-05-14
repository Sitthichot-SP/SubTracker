export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          display_name: string | null;
          currency: string;
          locale: string;
          is_premium: boolean;
          premium_until: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name?: string | null;
          currency?: string;
          locale?: string;
          is_premium?: boolean;
          premium_until?: string | null;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          amount: number;
          currency: string;
          billing_cycle: 'monthly' | 'yearly' | 'weekly' | 'quarterly';
          next_billing_date: string;
          start_date: string;
          category: string;
          color: string;
          icon: string | null;
          notes: string | null;
          status: 'active' | 'paused' | 'canceled' | 'trial';
          trial_end_date: string | null;
          reminder_days_before: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database['public']['Tables']['subscriptions']['Row'],
          'id' | 'created_at' | 'updated_at'
        > & { id?: string };
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>;
      };
      usage_ratings: {
        Row: {
          id: string;
          user_id: string;
          subscription_id: string;
          rating: 'unused' | 'fair' | 'used';
          rated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['usage_ratings']['Row'], 'id' | 'rated_at'> & {
          id?: string;
          rated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['usage_ratings']['Insert']>;
      };
      notification_settings: {
        Row: {
          user_id: string;
          reminder_enabled: boolean;
          reminder_days_before: number;
          reminder_time: string;
          daily_summary_enabled: boolean;
          weekly_summary_enabled: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          reminder_enabled?: boolean;
          reminder_days_before?: number;
          reminder_time?: string;
          daily_summary_enabled?: boolean;
          weekly_summary_enabled?: boolean;
        };
        Update: Partial<Database['public']['Tables']['notification_settings']['Insert']>;
      };
    };
  };
}
