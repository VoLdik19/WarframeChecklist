import { t } from '#lib/i18n/index.svelte.ts';
import type { WorldState } from '#lib/types/worldstate.ts';

/** Abstraction over the worldstate source (Dependency Inversion – the store does not know about HTTP). */
export interface WorldStateSource {
  fetch(): Promise<WorldState>;
}

const API_ROOT = 'https://api.warframestat.us';

/** Reads the live worldstate from the community Warframe Status API (warframestat.us). */
export class WarframeStatusApi implements WorldStateSource {
  constructor(private readonly platform: string) {}

  async fetch(): Promise<WorldState> {
    const url = `${API_ROOT}/${this.platform}/?language=en`;
    let response = await fetch(url);
    // The API sends errors with `Cache-Control: max-age=120`, so a short outage would stay stuck in the browser
    // cache for two minutes. Retry once past the browser cache (this also replaces the cached error).
    if (!response.ok) response = await fetch(url, { cache: 'reload' });
    if (!response.ok) throw new Error(t('error.worldstate', { status: response.status }));
    return (await response.json()) as WorldState;
  }
}
