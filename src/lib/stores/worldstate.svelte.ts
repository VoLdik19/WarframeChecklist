import { env } from '#lib/config/env.ts';
import { WarframeStatusApi, type WorldStateSource } from '#lib/services/worldstate/WorldStateService.ts';
import type { WorldState } from '#lib/types/worldstate.ts';

const REFRESH_MS = 60_000;
/** After a failed request (API outage, 404/5xx) try again sooner than the regular refresh. */
const RETRY_MS = 15_000;
const CACHE_KEY = 'wfcomp.worldstate.v1';

interface CachedWorldState {
  data: WorldState;
  updatedAt: number;
}

function readCache(): CachedWorldState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CachedWorldState) : null;
  } catch {
    return null;
  }
}

function writeCache(value: CachedWorldState) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(value));
  } catch {
    // Storage full or unavailable – the cache is only a fallback, so ignore.
  }
}

/**
 * Reactive worldstate with periodic refresh. The last successful snapshot is kept in localStorage, so when the
 * community API is down the dashboard still shows the last known state (cycles keep counting – see domain/cycles.ts).
 */
export class WorldStateStore {
  data = $state<WorldState | null>(null);
  error = $state<string | null>(null);
  loading = $state(false);
  updatedAt = $state<number | null>(null);

  constructor(private readonly source: WorldStateSource) {
    const cached = readCache();
    if (cached) {
      this.data = cached.data;
      this.updatedAt = cached.updatedAt;
    }
  }

  /** Returns whether the request succeeded. */
  async refresh(): Promise<boolean> {
    this.loading = true;
    try {
      const data = await this.source.fetch();
      this.data = data;
      this.error = null;
      this.updatedAt = Date.now();
      writeCache({ data, updatedAt: this.updatedAt });
      return true;
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      return false;
    } finally {
      this.loading = false;
    }
  }

  /** Starts polling (faster retries after a failure); returns a cleanup function (use from $effect/onMount). */
  start(): () => void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const tick = async () => {
      const ok = await this.refresh();
      if (!stopped) timer = setTimeout(tick, ok ? REFRESH_MS : RETRY_MS);
    };
    void tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }
}

export const worldState = new WorldStateStore(new WarframeStatusApi(env.platform));
