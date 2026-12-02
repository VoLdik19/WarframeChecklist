import type { Session, SupabaseClient } from '@supabase/supabase-js';

/** Thin wrapper around Supabase Auth (passwordless e-mail magic link – works on a static site). */
export class AuthService {
  constructor(private readonly client: SupabaseClient) {}

  async currentSession(): Promise<Session | null> {
    const { data } = await this.client.auth.getSession();
    return data.session;
  }

  onChange(callback: (session: Session | null) => void): () => void {
    const { data } = this.client.auth.onAuthStateChange((_event, session) => callback(session));
    return () => data.subscription.unsubscribe();
  }

  async sendMagicLink(email: string, redirectTo: string) {
    const { error } = await this.client.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
    if (error) throw error;
  }

  async signOut() {
    const { error } = await this.client.auth.signOut();
    if (error) throw error;
  }
}
