import type { Provider, Session, SupabaseClient } from '@supabase/supabase-js';

/** Thin wrapper around Supabase Auth: e-mail magic link and OAuth providers (both work on a static site). */
export class AuthService {
  constructor(private readonly client: SupabaseClient) {}

  async currentSession(): Promise<Session | null> {
    const { data, error } = await this.client.auth.getSession();
    // The server could not be reached to renew the session: that is not the same as being signed out.
    if (error?.name === 'AuthRetryableFetchError') throw error;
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

  /** Redirects the browser to the provider (e.g. Discord); Supabase brings the user back to `redirectTo`. */
  async signInWithOAuth(provider: Provider, redirectTo: string) {
    const { error } = await this.client.auth.signInWithOAuth({ provider, options: { redirectTo } });
    if (error) throw error;
  }

  async signOut() {
    const { error } = await this.client.auth.signOut();
    if (error) throw error;
  }
}
