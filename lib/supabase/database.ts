type Profile = {
  id: string;
  display_name: string;
  timezone: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Pick<Profile, "display_name"> & Partial<Pick<Profile, "timezone">>;
        Update: Partial<Pick<Profile, "display_name" | "timezone">>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
  };
};
