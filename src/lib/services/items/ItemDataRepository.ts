import { asset } from '$app/paths';
import { t } from '#lib/i18n/index.svelte.ts';
import type { StoreIndex } from '#lib/domain/traders.ts';
import type { HelminthFrame, LandingCraft, MasteryTab, ModEntry, ModGroup, PrimeTab } from '#lib/types/items.ts';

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
      // ?v=<content hash> – a new deploy never reuses JSON cached for the previous one.
      const url = `${asset(`data/${name}.json` as AssetPath)}?v=${__DATA_VERSION__}`;
      const request = fetchFn(url).then((r) => {
        if (!r.ok) throw new Error(t('error.dataLoad', { name, status: r.status }));
        return r.json();
      });
      request.catch(() => this.cache.delete(name));
      this.cache.set(name, request);
    }
    return this.cache.get(name) as Promise<T>;
  }

  primes = (fetchFn: Fetch) => this.load<PrimeTab[]>('primes', fetchFn);
  mastery = (fetchFn: Fetch) => this.load<MasteryTab[]>('mastery', fetchFn);
  helminth = (fetchFn: Fetch) => this.load<HelminthFrame[]>('helminth', fetchFn).then(normalizeHelminth);
  landingCrafts = (fetchFn: Fetch) => this.load<LandingCraft[]>('landing-crafts', fetchFn);
  mods = (fetchFn: Fetch) => this.load<ModGroup[]>('mods', fetchFn).then(normalizeModGroups);
  /** Loaded only when a trader is in a relay – it is only needed to read their stock. */
  storeIndex = (fetchFn: Fetch) => this.load<StoreIndex>('store-index', fetchFn);
}

/** Tolerates older bundles without sections, so a stale cache can never crash the Mods page. */
function normalizeModGroups(groups: ModGroup[]): ModGroup[] {
  return groups.map((g) => ({
    ...g,
    sections: g.sections ?? [],
    collapsibleSections: g.collapsibleSections ?? false,
    sectionLayout: g.sectionLayout ?? 'columns',
    mods: g.mods.map(({ chance, ...m }: ModEntry & { chance?: number | null }) => ({
      ...m,
      section: m.section ?? null,
      chances: m.chances ?? (chance != null ? [{ label: null, percent: chance }] : []),
      baro: m.baro ? { ...m.baro, lastVisit: m.baro.lastVisit ?? null } : null,
      note: m.note ?? null
    }))
  }));
}

/** Older bundles had a single `ability` string instead of `grants`. */
function normalizeHelminth(frames: (HelminthFrame & { ability?: string | null })[]): HelminthFrame[] {
  return frames.map(({ ability, ...frame }) => ({
    ...frame,
    grants:
      frame.grants ??
      (ability
        ? [{ name: ability, description: frame.abilities.find((a) => a.name === ability)?.description ?? '', source: null }]
        : [])
  }));
}

export const itemData = new ItemDataRepository();
