import type { WorldState } from '#lib/types/worldstate.ts';

export interface CycleDefinition {
  key: keyof WorldState;
  label: string;
  location: string;
  /** Human-friendly label + accent per API state value. */
  states: Record<string, { label: string; tone: StateTone }>;
}

export type StateTone = 'day' | 'night' | 'warm' | 'cold' | 'neutral';

/** Open-world / timed cycles shown on the dashboard. Add a row here to show a new cycle. */
export const CYCLES: CycleDefinition[] = [
  {
    key: 'cetusCycle',
    label: 'Plains of Eidolon',
    location: 'Cetus, Earth',
    states: { day: { label: 'Den', tone: 'day' }, night: { label: 'Noc', tone: 'night' } }
  },
  {
    key: 'vallisCycle',
    label: 'Orb Vallis',
    location: 'Fortuna, Venus',
    states: { warm: { label: 'Teplo', tone: 'warm' }, cold: { label: 'Zima', tone: 'cold' } }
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
    location: 'Země (mise)',
    states: { day: { label: 'Den', tone: 'day' }, night: { label: 'Noc', tone: 'night' } }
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
    location: 'Duviri – nálada',
    states: {
      joy: { label: 'Joy', tone: 'day' },
      anger: { label: 'Anger', tone: 'warm' },
      envy: { label: 'Envy', tone: 'neutral' },
      sorrow: { label: 'Sorrow', tone: 'cold' },
      fear: { label: 'Fear', tone: 'night' }
    }
  }
];
