import type { User } from '@supabase/supabase-js';

/** Best human-readable name: Discord global name → OAuth full name → e-mail local part. */
export function displayName(user: User): string {
  const meta = user.user_metadata ?? {};
  return (
    meta.custom_claims?.global_name ?? meta.full_name ?? meta.name ?? meta.user_name ?? user.email?.split('@')[0] ?? 'Účet'
  );
}

export const avatarUrl = (user: User): string | null => user.user_metadata?.avatar_url ?? null;

/** Provider the user signed in with (e.g. "discord", "email"). */
export const signInProvider = (user: User): string => user.app_metadata?.provider ?? 'email';
