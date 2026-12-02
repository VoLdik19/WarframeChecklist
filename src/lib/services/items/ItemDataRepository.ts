import { asset } from '$app/paths';
import type { HelminthFrame, MasteryTab, ModGroup, PrimeTab } from '#lib/types/items.ts';

type Fetch = typeof fetch;
type AssetPath = Parameters<typeof asset>[0];

/**
 * Loads the static data bundle generated from @wfcd/items (static/data/*.json).
 * Responses are cached per file; pass the `fetch` from a SvelteKit `load` function.
 */
class ItemDataRepository {
  private readonly cache = new Map<string, Promise<unknown>>();

  private load<T>(name: string, fetchFn: Fetch): Promise<T> {
    if (!this.cache.has(name)) {
      const request = fetchFn(asset(`data/${name}.json` as AssetPath)).then((r) => {
        if (!r.ok) throw new Error(`Nepodařilo se načíst data "${name}" (${r.status})`);
        return r.json();
      });
      request.catch(() => this.cache.delete(name));
      this.cache.set(name, request);
    }
    return this.cache.get(name) as Promise<T>;
  }

  primes = (fetchFn: Fetch) => this.load<PrimeTab[]>('primes', fetchFn);
  mastery = (fetchFn: Fetch) => this.load<MasteryTab[]>('mastery', fetchFn);
  helminth = (fetchFn: Fetch) => this.load<HelminthFrame[]>('helminth', fetchFn);
  mods = (fetchFn: Fetch) => this.load<ModGroup[]>('mods', fetchFn);
}

export const itemData = new ItemDataRepository();
