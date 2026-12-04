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

  private starting: Promise<AuthService> | null = null;
  private unsubscribe = () => {};
  private disposed = false;

  /**
   * Restores the session and subscribes to changes; returns unsubscribe.
   * The Supabase SDK (~220 kB) is only downloaded when someone may be signed in – a stored session or a sign-in
   * redirect in the URL. Everyone else gets `ready` right away and the SDK loads on the first sign-in click.
   */
  init(): () => void {
    if (!this.enabled) return () => {};
    this.disposed = false;
    if (mayHaveSession()) void this.start();
    else this.ready = true;
    return () => {
      this.disposed = true;
      this.unsubscribe();
    };
  }

  private start(): Promise<AuthService> {
    this.starting ??= (async () => {
      const client = await getSupabase()!;
      const service = new AuthService(client);
      this.service = service;
      if (!this.disposed) {
        this.unsubscribe = service.onChange((s) => {
          // Ignore token refreshes for the same user so progress is not reloaded needlessly.
          if (s?.user.id !== this.session?.user.id) this.session = s;
        });
      }
      this.session = await service.currentSession();
      this.ready = true;
      return service;
    })();
    return this.starting;
  }

  private async requireService(): Promise<AuthService> {
    if (!this.enabled) throw new Error(t('error.supabaseMissing'));
    return this.service ?? this.start();
  }

  async sendMagicLink(email: string, redirectTo: string) {
    return (await this.requireService()).sendMagicLink(email, redirectTo);
  }

  async signInWithOAuth(provider: Provider, redirectTo: string) {
    return (await this.requireService()).signInWithOAuth(provider, redirectTo);
  }

  async signOut() {
    return (await this.requireService()).signOut();
  }
}

/** Supabase keeps its session in localStorage under `sb-…`; sign-in links come back with tokens or a code in the URL. */
function mayHaveSession(): boolean {
  try {
    if (Object.keys(localStorage).some((key) => key.startsWith('sb-'))) return true;
  } catch {
    return true; // storage blocked: let the SDK decide
  }
  const { hash, search } = location;
  return /access_token=|error_description=/.test(hash) || /[?&](code|error_description)=/.test(search);
}
export const auth = new AuthStore();
