import { env } from '#lib/config/env.ts';
import { WarframeStatusApi, type WorldStateSource } from '#lib/services/worldstate/WorldStateService.ts';
import type { WorldState } from '#lib/types/worldstate.ts';

const REFRESH_MS = 60_000;

/** Reactive worldstate with periodic refresh. */
export class WorldStateStore {
  data = $state<WorldState | null>(null);
  error = $state<string | null>(null);
  loading = $state(false);
  updatedAt = $state<number | null>(null);

  constructor(private readonly source: WorldStateSource) {}

  async refresh() {
    this.loading = true;
    try {
      this.data = await this.source.fetch();
      this.error = null;
      this.updatedAt = Date.now();
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.loading = false;
    }
  }

  /** Starts polling; returns a cleanup function (use from $effect/onMount). */
  start(): () => void {
    void this.refresh();
    const timer = setInterval(() => void this.refresh(), REFRESH_MS);
    return () => clearInterval(timer);
  }
}

export const worldState = new WorldStateStore(new WarframeStatusApi(env.platform));
