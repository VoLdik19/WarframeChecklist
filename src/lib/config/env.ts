/** Runtime configuration read from PUBLIC_* environment variables (see .env.example). */
export const env = {
  supabaseUrl: (import.meta.env.PUBLIC_SUPABASE_URL as string | undefined) ?? '',
  supabaseAnonKey: (import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined) ?? '',
  platform: (import.meta.env.PUBLIC_WF_PLATFORM as string | undefined) || 'pc'
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
