/**
 * Mastery that does not come from the Codex items (wiki, Mastery Rank → Total Mastery).
 * `max` 1 is a checkbox, more is a counter; `xp` is per step.
 */
export interface MasterySource {
  id: string;
  name: string;
  max: number;
  xp: number;
}

export interface MasterySourceGroup {
  id: string;
  sources: MasterySource[];
}

const school = (id: string, name: string): MasterySource => ({ id, name, max: 10, xp: 1500 });

export const MASTERY_SOURCE_GROUPS: MasterySourceGroup[] = [
  {
    id: 'starChart',
    sources: [
      // 241 nodes give 14 569 XP together; not every node gives XP, so it is one "all done" box.
      { id: 'nodes', name: 'Star Chart', max: 1, xp: 14_569 },
      { id: 'junctions', name: 'Junctions', max: 13, xp: 1000 },
      { id: 'sp-nodes', name: 'Steel Path', max: 1, xp: 14_569 },
      { id: 'sp-junctions', name: 'Steel Path Junctions', max: 13, xp: 1000 }
    ]
  },
  {
    id: 'railjack',
    sources: [
      school('rj-tactical', 'Tactical'),
      school('rj-piloting', 'Piloting'),
      school('rj-gunnery', 'Gunnery'),
      school('rj-engineering', 'Engineering'),
      school('rj-command', 'Command')
    ]
  },
  {
    id: 'drifter',
    sources: [
      school('dr-combat', 'Combat'),
      school('dr-riding', 'Riding'),
      school('dr-opportunity', 'Opportunity'),
      school('dr-endurance', 'Endurance')
    ]
  },
  {
    id: 'other',
    // Plexus (Railjack companion) is not in the item data the Codex is built from.
    sources: [{ id: 'plexus', name: 'Plexus', max: 1, xp: 6000 }]
  }
];
