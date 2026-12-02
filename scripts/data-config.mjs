/**
 * Curated configuration for the local WFItems data build.
 * Everything that cannot be derived from @wfcd/items lives here so it is easy to fix.
 */

export { ITEM_TABS } from '../src/lib/config/item-tabs.js';

/**
 * Maps a WFItems item to one of ITEM_TABS (or null = ignored).
 * @param {{ category: string, type?: string, productCategory?: string }} item
 */
export function resolveTab(item) {
  if (item.type === 'Companion Weapon' || item.productCategory === 'SentinelWeapons') return 'companions';
  if (item.type === 'Necramech') return 'necramechs';
  if (/Component$/.test(item.type ?? '')) return 'modular';
  switch (item.category) {
    case 'Warframes':
      return 'warframes';
    case 'Primary':
      return 'primary';
    case 'Secondary':
      return 'secondary';
    case 'Melee':
      return 'melee';
    case 'Archwing':
    case 'Arch-Gun':
    case 'Arch-Melee':
      return 'archwing';
    case 'Sentinels':
    case 'SentinelWeapons':
    case 'Pets':
      return 'companions';
    case 'Misc':
      return 'modular';
    default:
      return null;
  }
}

/**
 * Ability each warframe grants when subsumed into the Helminth.
 * - string: one ability
 * - array of { name, source, description? }: the frame is listed once per entry as "<frame> (<source>)",
 *   `description` is used when WFItems has none for that ability;
 *   each subsumed separately (Sirius & Orion → Sirius gives Jade Stars, Orion gives Astral Shell)
 * - `null`: not verified yet; the UI lets the user pick from the frame's abilities.
 */
export const HELMINTH_ABILITIES = {
  Ash: 'Shuriken',
  Atlas: 'Petrify',
  Banshee: 'Silence',
  Baruuk: 'Elude',
  Caliban: 'Sentient Wrath',
  Chroma: 'Elemental Ward',
  Citrine: 'Fractured Blast',
  'Cyte-09': 'Resupply',
  Dagath: 'Grave Spirit',
  Dante: 'Dark Verse',
  Ember: 'Fire Blast',
  Equinox: 'Pacify & Provoke',
  Excalibur: 'Radial Blind',
  Follie: 'Self Portrait',
  Frost: 'Ice Wave',
  Gara: 'Spectrorage',
  Garuda: 'Blood Altar',
  Gauss: 'Thermal Sunder',
  Grendel: 'Nourish',
  Gyre: 'Coil Horizon',
  Harrow: 'Condemn',
  Hildryn: 'Pillage',
  Hydroid: 'Tentacle Swarm',
  Inaros: 'Sandstorm',
  Ivara: 'Quiver',
  Jade: 'Ophanim Eyes',
  Khora: 'Ensnare',
  Koumei: 'Omamori',
  Kullervo: 'Wrathful Advance',
  Lavos: 'Vial Rush',
  Limbo: 'Banish',
  Loki: 'Decoy',
  Mag: 'Pull',
  Mesa: 'Shooting Gallery',
  Mirage: 'Eclipse',
  Narin: 'Neote',
  Nekros: 'Terrify',
  Nezha: 'Fire Walker',
  Nidus: 'Larva',
  Nokko: 'Brightbonnet',
  Nova: 'Molecular Prime',
  Nyx: 'Mind Control',
  Oberon: 'Smite',
  Octavia: 'Resonator',
  Oraxia: 'Webbed Embrace',
  Protea: 'Dispensary',
  Qorvex: 'Disometric Guard',
  Revenant: 'Reave',
  Rhino: 'Roar',
  Saryn: 'Molt',
  Sevagoth: 'Gloom',
  'Sirius & Orion': [
    { name: 'Jade Stars', source: 'Sirius' },
    {
      name: 'Astral Shell',
      source: 'Orion',
      // Missing from WFItems; summarised from warframe.com (Sirius & Orion page).
      description:
        'Envelops Orion in an Astral Shell. When it takes damage, the shell turns into a decoy that draws enemy fire until it is destroyed.'
    }
  ],
  Styanax: 'Tharros Strike',
  Temple: 'Pyrotechnics',
  Titania: 'Spellbind',
  Trinity: 'Energy Vampire',
  Uriel: 'Remedium',
  Valkyr: 'Warcry',
  Vauban: 'Tesla Nervos',
  Volt: 'Shock',
  Voruna: "Lycath's Hunt",
  Wisp: 'Breach Surge',
  Wukong: 'Defy',
  Xaku: 'The Lost',
  Yareli: 'Aquablades',
  Zephyr: 'Airburst'
};

/** Warframes that exist as items but cannot be subsumed. */
export const HELMINTH_EXCLUDED = ['Excalibur Umbra', 'Helminth'];

/** Acolyte drops are no longer listed in the drop tables, so they are curated by name. */
const ACOLYTE_MODS = [
  'Argon Scope',
  'Bladed Rounds',
  'Blood Rush',
  'Body Count',
  'Focus Energy',
  'Maiming Strike',
  'Repeater Clip',
  'Sharpened Bullets',
  'Shrapnel Shot',
  'Spring-Loaded Blade',
  'Targeting Subsystem',
  'Weeping Wounds'
];

const dropsFrom = (pattern) => (mod) => (mod.drops ?? []).some((d) => pattern.test(d.location));
const onlyDropsFrom = (pattern) => (mod) =>
  (mod.drops ?? []).length > 0 && mod.drops.every((d) => pattern.test(d.location));
const nameStarts = (prefix) => (mod) => mod.name.startsWith(prefix);

/**
 * "Special" mod groups shown in the Mods overview.
 * Each group is a predicate over a WFItems mod – Open/Closed: add a group, no code changes elsewhere.
 */
export const MOD_GROUPS = [
  {
    id: 'nightmare',
    label: 'Nightmare mods',
    description: 'Odměny z Nightmare misí.',
    match: dropsFrom(/^Nightmare Mode Rewards/)
  },
  {
    id: 'corrupted',
    label: 'Orokin Vault (Corrupted)',
    description: 'Corrupted mody z Orokin vaultů v Derelictu.',
    match: dropsFrom(/^Derelict Vault/)
  },
  {
    id: 'acolyte',
    label: 'Acolyte mods',
    description: 'Mody z Acolytů (Angst, Malice, Mania, Misery, Torment, Violence).',
    match: (mod) => ACOLYTE_MODS.includes(mod.name)
  },
  {
    id: 'eidolon',
    label: 'Eidolon mods',
    description: 'Mody, které padají výhradně z Eidolonů.',
    match: onlyDropsFrom(/^Eidolon/)
  },
  {
    id: 'arbitration',
    label: 'Arbitration mods',
    description: 'Odměny z Arbitrations.',
    match: dropsFrom(/^Arbitrations/)
  },
  {
    id: 'primed',
    label: 'Primed mods',
    description: "Primed mody (Baro Ki'Teer).",
    match: nameStarts('Primed ')
  },
  {
    id: 'galvanized',
    label: 'Galvanized mods',
    description: 'Galvanized mody (Steel Path / Arbitrations).',
    match: nameStarts('Galvanized ')
  },
  {
    id: 'archon',
    label: 'Archon mods',
    description: 'Archon mody (Kahl / Archon Hunt).',
    match: nameStarts('Archon ')
  },
  {
    id: 'umbral',
    label: 'Umbral & Sacrificial',
    description: 'Umbral a Sacrificial set mody.',
    match: (mod) => /^(Umbral|Sacrificial) /.test(mod.name)
  },
  {
    id: 'amalgam',
    label: 'Amalgam mods',
    description: 'Amalgam mody (Deimos / Necramechs).',
    match: nameStarts('Amalgam ')
  }
];
