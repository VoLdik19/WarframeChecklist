import { t } from '#lib/i18n/index.svelte.ts';
import type { WorldState } from '#lib/types/worldstate.ts';

/** Abstraction over the worldstate source (Dependency Inversion – the store does not know about HTTP). */
export interface WorldStateSource {
  fetch(signal?: AbortSignal): Promise<WorldState>;
}

const API_ROOT = 'https://api.warframestat.us';

/** Reads the live worldstate from the community Warframe Status API (warframestat.us). */
export class WarframeStatusApi implements WorldStateSource {
  constructor(
    private readonly platform: string,
    private readonly language = 'en'
  ) {}

  async fetch(signal?: AbortSignal): Promise<WorldState> {
    const response = await fetch(`${API_ROOT}/${this.platform}/?language=${this.language}`, { signal });
    if (!response.ok) throw new Error(t('error.worldstate', { status: response.status }));
    return (await response.json()) as WorldState;
  }
}
