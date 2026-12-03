import type { Provider, Session } from '@supabase/supabase-js';
import { isSupabaseConfigured } from '#lib/config/env.ts';
import { t } from '#lib/i18n/index.svelte.ts';
import { AuthService } from '#lib/services/auth/AuthService.ts';
import { getSupabase } from '#lib/services/supabase/client.ts';

/** Reactive auth state. In local-only mode `enabled` is false and nothing happens. */
class AuthStore {
  readonly enabled = isSupabaseConfigured;
  session = $state<Session | null>(null);
  ready = $state(!isSupabaseConfigured);

  private service: AuthService | null = null;

  get user() {
    return this.session?.user ?? null;
  }

  /** Loads the current session and subscribes to changes; returns unsubscribe. */
  init(): () => void {
    const clientPromise = getSupabase();
    if (!clientPromise) return () => {};

    let unsubscribe = () => {};
    let disposed = false;
    void clientPromise.then(async (client) => {
      if (disposed) return;
      this.service = new AuthService(client);
      unsubscribe = this.service.onChange((s) => {
        // Ignore token refreshes for the same user so progress is not reloaded needlessly.
        if (s?.user.id !== this.session?.user.id) this.session = s;
      });
      this.session = await this.service.currentSession();
      this.ready = true;
    });
    return () => {
      disposed = true;
      unsubscribe();
    };
  }

  private requireService(): AuthService {
    if (!this.service) throw new Error(t('error.supabaseMissing'));
    return this.service;
  }

  sendMagicLink(email: string, redirectTo: string) {
    return this.requireService().sendMagicLink(email, redirectTo);
  }

  signInWithOAuth(provider: Provider, redirectTo: string) {
    return this.requireService().signInWithOAuth(provider, redirectTo);
  }

  signOut() {
    return this.requireService().signOut();
  }
}

export const auth = new AuthStore();
