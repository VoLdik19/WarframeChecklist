import type { LocalizedText } from '#lib/i18n/index.svelte.ts';
import type { WorldState } from '#lib/types/worldstate.ts';

export interface CycleDefinition {
  key: keyof WorldState;
  label: string;
  location: LocalizedText | string;
  /** Human-friendly label (translated where it is not a game term) + accent per API state value. */
  states: Record<string, { label: LocalizedText | string; tone: StateTone }>;
}

export type StateTone = 'day' | 'night' | 'warm' | 'cold' | 'neutral';

/** Open-world / timed cycles shown on the dashboard. Add a row here to show a new cycle. */
export const CYCLES: CycleDefinition[] = [
  {
    key: 'cetusCycle',
    label: 'Plains of Eidolon',
    location: 'Cetus, Earth',
    states: { day: { label: { cs: 'Den', en: 'Day' }, tone: 'day' }, night: { label: { cs: 'Noc', en: 'Night' }, tone: 'night' } }
  },
  {
    key: 'vallisCycle',
    label: 'Orb Vallis',
    location: 'Fortuna, Venus',
    states: { warm: { label: { cs: 'Teplo', en: 'Warm' }, tone: 'warm' }, cold: { label: { cs: 'Zima', en: 'Cold' }, tone: 'cold' } }
  },
  {
    key: 'cambionCycle',
    label: 'Cambion Drift',
    location: 'Necralisk, Deimos',
    states: { fass: { label: 'Fass', tone: 'day' }, vome: { label: 'Vome', tone: 'night' } }
  },
  {
    key: 'earthCycle',
    label: 'Earth',
    location: { cs: 'Země (mise)', en: 'Earth (missions)' },
    states: { day: { label: { cs: 'Den', en: 'Day' }, tone: 'day' }, night: { label: { cs: 'Noc', en: 'Night' }, tone: 'night' } }
  },
  {
    key: 'zarimanCycle',
    label: 'Zariman',
    location: 'Zariman Ten Zero',
    states: { corpus: { label: 'Corpus', tone: 'cold' }, grineer: { label: 'Grineer', tone: 'warm' } }
  },
  {
    key: 'duviriCycle',
    label: 'Duviri',
    location: { cs: 'Duviri – nálada', en: 'Duviri – mood' },
    states: {
      joy: { label: 'Joy', tone: 'day' },
      anger: { label: 'Anger', tone: 'warm' },
      envy: { label: 'Envy', tone: 'neutral' },
      sorrow: { label: 'Sorrow', tone: 'cold' },
      fear: { label: 'Fear', tone: 'night' }
    }
  }
];
