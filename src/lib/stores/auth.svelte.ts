import type { Provider, Session } from '@supabase/supabase-js';
import { isSupabaseConfigured } from '#lib/config/env.ts';
import { t } from '#lib/i18n/index.svelte.ts';
import { AuthService } from '#lib/services/auth/AuthService.ts';
import { getSupabase } from '#lib/services/supabase/client.ts';

/** How soon a failed session restore is tried again. */
const RETRY_MS = 15_000;

/** Reactive auth state. In local-only mode `enabled` is false and nothing happens. */
class AuthStore {
  readonly enabled = isSupabaseConfigured;
  session = $state<Session | null>(null);
  ready = $state(!isSupabaseConfigured);
  /** The saved session could not be restored (e.g. offline); it is tried again every few seconds. */
  error = $state<unknown>(null);

  private service: AuthService | null = null;

  get user() {
    return this.session?.user ?? null;
  }

  private starting: Promise<AuthService> | null = null;
  private unsubscribe = () => {};
  private disposed = false;
  private retry: ReturnType<typeof setTimeout> | undefined;

  /**
   * Restores the session and subscribes to changes; returns unsubscribe.
   * The Supabase SDK (~220 kB) is only downloaded when someone may be signed in – a stored session or a sign-in
   * redirect in the URL. Everyone else gets `ready` right away and the SDK loads on the first sign-in click.
   */
  init(): () => void {
    if (!this.enabled) return () => {};
    this.disposed = false;
    if (mayHaveSession()) void this.restore();
    else this.ready = true;
    return () => {
      this.disposed = true;
      clearTimeout(this.retry);
      this.unsubscribe();
    };
  }

  private async restore() {
    try {
      await this.start();
    } catch (e) {
      this.error = e;
      if (!this.disposed) this.retry = setTimeout(() => void this.restore(), RETRY_MS);
    }
  }

  private start(): Promise<AuthService> {
    this.starting ??= (async () => {
      const client = await getSupabase()!;
      const service = new AuthService(client);
      if (!this.disposed) {
        this.unsubscribe();
        this.unsubscribe = service.onChange((s) => {
          // Ignore token refreshes for the same user so progress is not reloaded needlessly.
          if (s?.user.id !== this.session?.user.id) this.session = s;
        });
      }
      this.session = await service.currentSession();
      this.service = service;
      this.error = null;
      this.ready = true;
      return service;
    })();
    // A failed start must not be remembered, the next call tries again.
    this.starting.catch(() => (this.starting = null));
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
