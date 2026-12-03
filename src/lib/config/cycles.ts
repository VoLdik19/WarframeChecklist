import type { LocalizedText } from '#lib/i18n/index.svelte.ts';
import type { WorldState } from '#lib/types/worldstate.ts';

export interface CycleDefinition {
  key: keyof WorldState;
  label: string;
  location: LocalizedText | string;
  /**
   * Human-friendly label (translated where it is not a game term), accent and length in minutes per API state value.
   * Listed in the order the states rotate in game, so the cycle can be projected forward when the API lags behind.
   */
  states: Record<string, { label: LocalizedText | string; tone: StateTone; minutes: number }>;
}

export type StateTone = 'day' | 'night' | 'warm' | 'cold' | 'neutral';

/** Open-world / timed cycles shown on the dashboard. Add a row here to show a new cycle. */
export const CYCLES: CycleDefinition[] = [
  {
    key: 'cetusCycle',
    label: 'Plains of Eidolon',
    location: 'Cetus, Earth',
    states: { day: { label: { cs: 'Den', en: 'Day' }, tone: 'day', minutes: 100 }, night: { label: { cs: 'Noc', en: 'Night' }, tone: 'night', minutes: 50 } }
  },
  {
    key: 'vallisCycle',
    label: 'Orb Vallis',
    location: 'Fortuna, Venus',
    states: { warm: { label: { cs: 'Teplo', en: 'Warm' }, tone: 'warm', minutes: 400 / 60 }, cold: { label: { cs: 'Zima', en: 'Cold' }, tone: 'cold', minutes: 20 } }
  },
  {
    key: 'cambionCycle',
    label: 'Cambion Drift',
    location: 'Necralisk, Deimos',
    states: { fass: { label: 'Fass', tone: 'day', minutes: 100 }, vome: { label: 'Vome', tone: 'night', minutes: 50 } }
  },
  {
    key: 'earthCycle',
    label: 'Earth',
    location: { cs: 'Země (mise)', en: 'Earth (missions)' },
    states: { day: { label: { cs: 'Den', en: 'Day' }, tone: 'day', minutes: 240 }, night: { label: { cs: 'Noc', en: 'Night' }, tone: 'night', minutes: 240 } }
  },
  {
    key: 'zarimanCycle',
    label: 'Zariman',
    location: 'Zariman Ten Zero',
    states: { corpus: { label: 'Corpus', tone: 'cold', minutes: 150 }, grineer: { label: 'Grineer', tone: 'warm', minutes: 150 } }
  },
  {
    key: 'duviriCycle',
    label: 'Duviri',
    location: { cs: 'Duviri – nálada', en: 'Duviri – mood' },
    states: {
      joy: { label: 'Joy', tone: 'day', minutes: 120 },
      anger: { label: 'Anger', tone: 'warm', minutes: 120 },
      envy: { label: 'Envy', tone: 'neutral', minutes: 120 },
      sorrow: { label: 'Sorrow', tone: 'cold', minutes: 120 },
      fear: { label: 'Fear', tone: 'night', minutes: 120 }
    }
  }
];
