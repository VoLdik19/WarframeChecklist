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
 * Ability each warframe grants when subsumed into the Helminth – "Subsumable Ability Checklist" on
 * https://wiki.warframe.com/w/Helminth (the wiki is authoritative).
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
  Baruuk: 'Lull',
  Caliban: 'Sentient Wrath',
  Chroma: 'Elemental Ward',
  Citrine: 'Fractured Blast',
  'Cyte-09': 'Evade',
  Dagath: 'Wyrd Scythes',
  Dante: 'Dark Verse',
  Ember: 'Fire Blast',
  Equinox: 'Rest & Rage',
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
  Hydroid: 'Tempest Barrage',
  Inaros: 'Desiccation',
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
  Nova: 'Null Star',
  Nyx: 'Mind Control',
  Oberon: 'Smite',
  Octavia: 'Resonator',
  Oraxia: 'Webbed Embrace',
  Protea: 'Dispensary',
  Qorvex: 'Chyrinka Pillar',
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
  Trinity: 'Well of Life',
  Uriel: 'Remedium',
  Valkyr: 'Warcry',
  Vauban: 'Tesla Nervos',
  Volt: 'Shock',
  Voruna: "Lycath's Hunt",
  Wisp: 'Breach Surge',
  Wukong: 'Defy',
  Xaku: "Xata's Whisper",
  Yareli: 'Aquablades',
  Zephyr: 'Airburst'
};

/** Warframes that exist as items but cannot be subsumed. */
export const HELMINTH_EXCLUDED = ['Excalibur Umbra', 'Helminth'];

/* ------------------------------------------------------------------------------------------------
 * Special mod groups. Every list follows the Warframe wiki (source URL next to each group).
 * The wiki is authoritative: WFItems only supplies images, rarity and mod type.
 * ---------------------------------------------------------------------------------------------- */

/** Case-insensitive name match (wiki writes "Bane of", WFItems "Bane Of"). */
const named = (names) => {
  const wanted = new Set(names.map((n) => n.toLowerCase()));
  return (mod) => wanted.has(mod.name.toLowerCase());
};

/** Sections used when a group is ordered by mod type. Empty sections are dropped by the build. */
const TYPE_SECTIONS = [
  { id: 'warframe', label: 'Warframe' },
  { id: 'primary', label: 'Primary' },
  { id: 'secondary', label: 'Secondary' },
  { id: 'melee', label: 'Melee' },
  { id: 'companion', label: 'Companion' },
  { id: 'archwing', label: 'Archwing' }
];

const TYPE_TO_SECTION = {
  'Warframe Mod': 'warframe',
  'Primary Mod': 'primary',
  'Shotgun Mod': 'primary',
  'Secondary Mod': 'secondary',
  'Melee Mod': 'melee',
  'Companion Mod': 'companion',
  'Archwing Mod': 'archwing',
  'Arch-Gun Mod': 'archwing',
  'Arch-Melee Mod': 'archwing'
};

/** Group of named mods split by type (Warframe → Primary → Secondary → Melee → …). */
const byType = (names) => ({
  match: named(names),
  sections: TYPE_SECTIONS,
  sectionOf: (mod) => TYPE_TO_SECTION[mod.type] ?? null,
  expected: names.length
});

/**
 * Group split by where the mods come from; each section lists its mods explicitly.
 * A mod is a name, `[name, dropChance]` (percent from the wiki drop table) or `{ name, note }`.
 * A section `note` (price, condition…) applies to all its mods; `dropsFrom` (RegExp on the WFItems drop location)
 * fills drop chances from the official drop tables for mods without a manual chance.
 */
const bySource = (sections) => {
  const entries = sections.flatMap(({ id, note = null, dropsFrom = null, mods }) =>
    mods.map((m) => {
      const [name, chance, modNote] = Array.isArray(m) ? [m[0], m[1], null] : typeof m === 'string' ? [m, null, null] : [m.name, null, m.note];
      return [name.toLowerCase(), { section: id, chance, note: modNote ?? note, dropsFrom }];
    })
  );
  const byName = new Map(entries);
  const info = (mod) => byName.get(mod.name.toLowerCase());
  return {
    match: (mod) => byName.has(mod.name.toLowerCase()),
    sections: sections.map(({ mods: _mods, note: _note, dropsFrom: _drops, ...section }) => section),
    sectionOf: (mod) => info(mod)?.section ?? null,
    chanceOf: (mod) => info(mod)?.chance ?? null,
    noteOf: (mod) => info(mod)?.note ?? null,
    dropsFromOf: (mod) => info(mod)?.dropsFrom ?? null,
    expected: byName.size
  };
};

/** Flat group without sub-headings. */
const flat = (names) => ({ match: named(names), expected: names.length });

/**
 * Baro Ki'Teer prices of Primed mods: [ducats, credits]. Source: wiki data module
 * https://wiki.warframe.com/w/Module:Baro/data (DucatCost / CreditCost). Prices are fixed per item.
 * Mods missing here are not sold by Baro (Daily Tribute rewards).
 */
const PRIMED_BARO_PRICES = {
  'Primed Ammo Chain': [390, 210000],
  'Primed Ammo Stock': [280, 200000],
  'Primed Animal Instinct': [300, 200000],
  'Primed Bane of Corpus': [400, 140000],
  'Primed Bane of Grineer': [400, 140000],
  'Primed Bane of Infested': [400, 140000],
  'Primed Bane of Orokin': [400, 140000],
  'Primed Bane of The Murmur': [375, 130000],
  'Primed Charged Shell': [350, 200000],
  'Primed Chilling Grasp': [350, 125000],
  'Primed Cleanse Corpus': [350, 140000],
  'Primed Cleanse Grineer': [350, 140000],
  'Primed Cleanse Infested': [350, 140000],
  'Primed Cleanse Orokin': [350, 140000],
  'Primed Cleanse The Murmur': [375, 130000],
  'Primed Combustion Rounds': [390, 210000],
  'Primed Continuity': [350, 100000],
  'Primed Convulsion': [350, 175000],
  'Primed Counterbalance': [300, 220000],
  'Primed Cryo Rounds': [350, 110000],
  'Primed Deadly Efficiency': [375, 300000],
  'Primed Dual Rounds': [400, 250000],
  'Primed Expel Corpus': [350, 140000],
  'Primed Expel Grineer': [350, 140000],
  'Primed Expel Infested': [350, 140000],
  'Primed Expel Orokin': [350, 140000],
  'Primed Expel The Murmur': [375, 130000],
  'Primed Fast Hands': [375, 120000],
  'Primed Fever Strike': [350, 200000],
  'Primed Firestorm': [350, 175000],
  'Primed Flow': [350, 110000],
  'Primed Fulmination': [350, 175000],
  'Primed Heated Charge': [350, 175000],
  'Primed Heavy Trauma': [350, 100000],
  'Primed Magazine Warp': [280, 200000],
  'Primed Morphic Transformer': [350, 150000],
  'Primed Pack Leader': [300, 200000],
  'Primed Pistol Ammo Mutation': [400, 140000],
  'Primed Pistol Gambit': [400, 220000],
  'Primed Point Blank': [300, 110000],
  'Primed Polar Magazine': [390, 210000],
  'Primed Pressure Point': [385, 300000],
  'Primed Quickdraw': [375, 120000],
  'Primed Ravage': [280, 100000],
  'Primed Reach': [300, 220000],
  'Primed Redirection': [350, 225000],
  'Primed Regen': [300, 220000],
  'Primed Rifle Ammo Mutation': [400, 140000],
  'Primed Rubedo-Lined Barrel': [350, 175000],
  'Primed Shotgun Ammo Mutation': [400, 140000],
  'Primed Slip Magazine': [280, 200000],
  'Primed Smite Corpus': [350, 140000],
  'Primed Smite Grineer': [350, 140000],
  'Primed Smite Infested': [350, 140000],
  'Primed Smite Orokin': [350, 140000],
  'Primed Smite The Murmur': [375, 130000],
  'Primed Sniper Ammo Mutation': [400, 140000],
  'Primed Stabilizer': [300, 220000],
  'Primed Steady Hands': [300, 220000],
  'Primed Tactical Pump': [300, 140000],
  'Primed Target Cracker': [400, 150000],
  'Primed Venomous Clip': [390, 210000]
};

/**
 * Mod groups shown on the Mods page, in this order (Open/Closed: add a group here, nothing else changes).
 * Each group: id, label, description (texts as { cs, en }, or a plain string for game terms), collapsibleSections?, sectionLayout? ('columns' default | 'stacked'),
 * note? (shown on every mod without a chance/price), baroPrices? ({ name: [ducats, credits] }), dropsFrom? (RegExp – drop chances from WFItems drop locations)
 * + { match, sections?, sectionOf?, chanceOf?, noteOf?, dropsFromOf?, expected } from the helpers above.
 * `expected` lets the build warn when WFItems is missing a wiki mod.
 */
export const MOD_GROUPS = [
  {
    // https://wiki.warframe.com/w/Nightmare_Mode_Mods – "List of Nightmare Mods" / Drop Locations
    id: 'nightmare',
    label: { cs: 'Nightmare mody', en: 'Nightmare mods' },
    description: { cs: 'Odměny za Nightmare mise. Do které skupiny mod patří, určuje planeta mise.', en: "Nightmare mission rewards. The mission's planet decides which group a mod drops in." },
    // Skupiny A/B/C can be collapsed individually. Drop chances: "Drop Locations" table on the wiki.
    collapsibleSections: true,
    ...bySource([
      {
        id: 'a',
        label: { cs: 'Skupina A', en: 'Group A' },
        hint: { cs: 'Merkur, Venuše, Země, Mars', en: 'Mercury, Venus, Earth, Mars' },
        mods: [
          ['Chilling Reload', 22.11], ['Accelerated Blast', 18.97], ['Ice Storm', 18.97], ['Stunning Speed', 18.97],
          ['Wildfire', 18.97], ['Blaze', 1.01], ['Hammer Shot', 1.01]
        ]
      },
      {
        id: 'b',
        label: { cs: 'Skupina B', en: 'Group B' },
        hint: { cs: 'Phobos, Ceres, Jupiter, Europa, Void, Lua, Kuva Fortress, Deimos, Saturn', en: 'Phobos, Ceres, Jupiter, Europa, Void, Lua, Kuva Fortress, Deimos, Saturn' },
        mods: [
          ['Drifting Contact', 22.56], ['Armored Agility', 15.49], ['Fortitude', 15.49], ['Rending Strike', 15.49],
          ['Seeking Fury', 15.49], ['Shred', 15.49]
        ]
      },
      {
        id: 'c',
        label: { cs: 'Skupina C', en: 'Group C' },
        hint: { cs: 'Uran, Neptun, Pluto, Eris, Sedna', en: 'Uranus, Neptune, Pluto, Eris, Sedna' },
        mods: [
          ['Streamlined Form', 22.56], ['Animal Instinct', 15.49], ['Constitution', 15.49], ['Focus Energy', 15.49],
          ['Lethal Torrent', 15.49], ['Vigor', 15.49]
        ]
      }
    ])
  },
  {
    // https://wiki.warframe.com/w/Corrupted_Mods – "List of Corrupted Mods"
    id: 'corrupted',
    label: { cs: 'Corrupted mody', en: 'Corrupted mods' },
    description: { cs: 'Mody z Orokin Vaultů v Orokin Derelictu (vault otevřeš s Dragon Key).', en: 'Mods from Orokin Vaults in the Orokin Derelict (opened with a Dragon Key).' },
    dropsFrom: /^Derelict Vault$/,
    ...byType([
      'Blind Rage', 'Catalyzing Shields', 'Fleeting Expertise', 'Narrow Minded', 'Overextended', 'Transient Fortitude',
      'Tainted Mag', 'Critical Delay', 'Heavy Caliber', 'Vile Precision', 'Vile Acceleration', 'Depleted Reload',
      'Burdened Magazine', 'Vicious Spread', 'Tainted Shell', 'Frail Momentum', 'Critical Deceleration',
      'Anemic Agility', 'Creeping Bullseye', 'Hollow Point', 'Magnum Force', 'Tainted Clip',
      'Spoiled Strike', 'Corrupt Charge'
    ])
  },
  {
    // https://wiki.warframe.com/w/Category:Silver_Grove_Specter – "Mod Drops" and the Apothic that summons each Specter
    id: 'specter',
    label: { cs: 'Specter mody', en: 'Specter mods' },
    description: { cs: 'Padají ze Silver Grove Specterů. Vyvoláš je Apothicem u svatyně Silver Grove v Grineer Forest misích na Zemi.', en: 'Dropped by the Silver Grove Specters, summoned with an Apothic at the Silver Grove shrine in Grineer Forest missions on Earth.' },
    collapsibleSections: true,
    ...bySource([
      {
        id: 'orphid',
        label: 'Orphid Specter',
        hint: { cs: 'vyvoláš s Twilight Apothic', en: 'summoned with Twilight Apothic' },
        mods: [['Brief Respite', 38.6], ['Stand United', 29.82], ['Atlantis Vulcan', 21.05], ['Crossing Snakes', 10.53]]
      },
      {
        id: 'knave',
        label: 'Knave Specter',
        hint: { cs: 'vyvoláš s Nightfall Apothic', en: 'summoned with Nightfall Apothic' },
        mods: [['Pistol Amp', 51.52], ['Blind Justice', 36.36], ['Crimson Dervish', 6.06], ['Growing Power', 6.06]]
      },
      {
        id: 'feyarch',
        label: 'Feyarch Specter',
        hint: { cs: 'vyvoláš s Sunrise Apothic', en: 'summoned with Sunrise Apothic' },
        mods: [['Shotgun Amp', 51.52], ['Final Harbinger', 36.36], ['Empowered Blades', 6.06], ['High Noon', 6.06]]
      }
    ])
  },
  {
    // https://wiki.warframe.com/w/Galvanized_Mods
    id: 'galvanized',
    label: { cs: 'Galvanized mody', en: 'Galvanized mods' },
    description: { cs: 'Kupují se v Arbitration Honors za Vitus Essence.', en: 'Bought in Arbitration Honors for Vitus Essence.' },
    note: '20 Vitus Essence',
    ...byType([
      'Galvanized Chamber', 'Galvanized Aptitude', 'Galvanized Scope', 'Galvanized Hell', 'Galvanized Savvy',
      'Galvanized Acceleration', 'Galvanized Diffusion', 'Galvanized Shot', 'Galvanized Crosshairs',
      'Galvanized Elementalist', 'Galvanized Reflex', 'Galvanized Steel'
    ])
  },
  {
    // https://wiki.warframe.com/w/Arbitrations – mission rewards + Arbitration Honors (Galvanized mods have their own group)
    id: 'arbitration',
    label: { cs: 'Arbitration mody', en: 'Arbitration mods' },
    description: { cs: 'Mody z Arbitrations. Galvanized mody z Arbitration Honors jsou ve vlastní skupině.', en: 'Mods from Arbitrations. Galvanized mods from Arbitration Honors have their own group.' },
    ...bySource([
      {
        id: 'rewards',
        label: { cs: 'Odměny z misí', en: 'Mission rewards' },
        hint: { cs: 'šance podle rotace A/B/C; lze koupit i v Arbitration Honors', en: 'chance per rotation A/B/C; also sold in Arbitration Honors' },
        dropsFrom: /^Arbitrations, Rotation [A-C]$/,
        mods: ['Adaptation', 'Combat Discipline', 'Aerodynamic', 'Shepherd', 'Melee Guidance', 'Swift Momentum']
      },
      {
        id: 'honors',
        label: 'Arbitration Honors',
        hint: { cs: 'za Vitus Essence', en: 'for Vitus Essence' },
        // Prices: https://wiki.warframe.com/w/Arbiters_of_Hexis – Arbitration Honors
        note: '20 Vitus Essence',
        mods: [
          'Sharpshooter', 'Cautious Shot', 'Power Donation', 'Vigorous Swap', 'Rolling Guard',
          { name: 'Preparation', note: '30 Vitus Essence' },
          { name: 'Aerial Ace', note: '30 Vitus Essence' },
          { name: 'Mending Shot', note: '30 Vitus Essence' },
          { name: 'Energizing Shot', note: '30 Vitus Essence' }
        ]
      }
    ])
  },
  {
    // https://wiki.warframe.com/w/Archon_Mods
    id: 'archon',
    label: { cs: 'Archon mody', en: 'Archon mods' },
    // https://wiki.warframe.com/w/Chipper – 40 Stock each, needs Rank 3: Fort
    description: { cs: "Warframe mody od Chippera v Kahl's Garrison (potřeba Rank 3: Fort).", en: "Warframe mods from Chipper in Kahl's Garrison (requires Rank 3: Fort)." },
    note: '40 Stock',
    ...flat(['Archon Continuity', 'Archon Flow', 'Archon Intensify', 'Archon Stretch', 'Archon Vitality'])
  },
  {
    // https://wiki.warframe.com/w/Amalgam_Mods
    id: 'amalgam',
    label: { cs: 'Amalgam mody', en: 'Amalgam mods' },
    description: { cs: 'Odměny z Thermia Fractures a za poražení Ropalolysta.', en: 'Rewards from Thermia Fractures and for defeating the Ropalolyst.' },
    ...bySource([
      {
        id: 'thermia',
        label: 'Thermia Fractures',
        hint: { cs: 'Orb Vallis – jednorázové odměny za body', en: 'Orb Vallis – one-time rewards for points' },
        // https://wiki.warframe.com/w/Thermia_Fractures – Rewards (no drop chance, fixed point thresholds)
        mods: [
          { name: 'Amalgam Shotgun Barrage', note: { cs: '25 bodů', en: '25 points' } },
          { name: 'Amalgam Serration', note: { cs: '25 bodů', en: '25 points' } },
          { name: 'Amalgam Barrel Diffusion', note: { cs: '50 bodů', en: '50 points' } },
          { name: 'Amalgam Organ Shatter', note: { cs: '50 bodů', en: '50 points' } }
        ]
      },
      {
        id: 'ropalolyst',
        label: 'Ropalolyst',
        hint: 'Jupiter',
        dropsFrom: /Ropalolyst/,
        mods: ['Amalgam Argonak Metal Auger', 'Amalgam Daikyu Target Acquired', 'Amalgam Furax Body Count', 'Amalgam Javlok Magazine Warp', 'Amalgam Ripkas True Steel']
      }
    ])
  },
  {
    // https://wiki.warframe.com/w/Eidolon_Teralyst, _Gantulyst, _Hydrolyst – "Mod Drops"
    id: 'eidolon',
    label: { cs: 'Eidolon mody', en: 'Eidolon mods' },
    description: { cs: 'Padají z Eidolonů na Plains of Eidolon (jen v noci).', en: 'Dropped by Eidolons on the Plains of Eidolon (night only).' },
    dropsFrom: /^Eidolon (Teralyst|Gantulyst|Hydrolyst)$/,
    ...bySource([
      {
        id: 'teralyst',
        label: 'Teralyst',
        mods: ['Lethal Momentum', 'Fatal Acceleration', 'Terminal Velocity', 'Collision Force', 'Pummel', 'Crash Course', 'Full Contact']
      },
      {
        id: 'gantulyst',
        label: 'Gantulyst',
        mods: ['Perpetual Agony', 'Lingering Torment', 'Continuous Misery', 'Auger Strike', 'Bore', 'Piercing Caliber', 'Breach Loader']
      },
      {
        id: 'hydrolyst',
        label: 'Hydrolyst',
        mods: ['Shotgun Barrage', 'Gunslinger', 'Speed Trigger', 'Buzz Kill', 'Maim', 'Fanged Fusillade', 'Sweeping Serration']
      }
    ])
  },
  {
    // https://wiki.warframe.com/w/Primed_Mods
    id: 'primed',
    label: { cs: 'Primed mody', en: 'Primed mods' },
    description: { cs: "Vylepšené verze běžných modů, většinou od Baro Ki'Teera.", en: "Upgraded versions of common mods, mostly from Baro Ki'Teer." },
    // Too many mods per type for columns – sub-groups are stacked, each in a multi-column grid.
    sectionLayout: 'stacked',
    baroPrices: PRIMED_BARO_PRICES,
    // Not sold by Baro: https://wiki.warframe.com/w/Primed_Mods – Acquisition
    note: 'Daily Tribute',
    ...byType([
      'Primed Continuity', 'Primed Flow', 'Primed Redirection', 'Primed Sure Footed', 'Primed Vigor',
      'Primed Bane of Corpus', 'Primed Bane of Orokin', 'Primed Bane of Grineer', 'Primed Bane of Infested', 'Primed Bane of The Murmur',
      'Primed Cryo Rounds', 'Primed Fast Hands', 'Primed Firestorm', 'Primed Magazine Warp', 'Primed Rifle Ammo Mutation',
      'Primed Shred', 'Primed Stabilizer', 'Primed Sniper Ammo Mutation',
      'Primed Ammo Stock', 'Primed Charged Shell', 'Primed Chilling Grasp', 'Primed Cleanse Corpus', 'Primed Cleanse Orokin',
      'Primed Cleanse Grineer', 'Primed Cleanse Infested', 'Primed Cleanse The Murmur', 'Primed Counterbalance',
      'Primed Point Blank', 'Primed Ravage', 'Primed Shotgun Ammo Mutation', 'Primed Tactical Pump',
      'Primed Fever Strike', 'Primed Fury', 'Primed Heavy Trauma', 'Primed Pressure Point', 'Primed Reach',
      'Primed Smite Corpus', 'Primed Smite Orokin', 'Primed Smite Grineer', 'Primed Smite Infested', 'Primed Smite The Murmur',
      'Primed Convulsion', 'Primed Expel Corpus', 'Primed Expel Orokin', 'Primed Expel Grineer', 'Primed Expel Infested',
      'Primed Expel The Murmur', 'Primed Fulmination', 'Primed Heated Charge', 'Primed Pistol Ammo Mutation',
      'Primed Pistol Gambit', 'Primed Quickdraw', 'Primed Slip Magazine', 'Primed Steady Hands', 'Primed Target Cracker',
      'Primed Morphic Transformer', 'Primed Ammo Chain', 'Primed Combustion Rounds', 'Primed Deadly Efficiency',
      'Primed Dual Rounds', 'Primed Polar Magazine', 'Primed Rubedo-Lined Barrel', 'Primed Venomous Clip',
      'Primed Regen', 'Primed Animal Instinct', 'Primed Pack Leader'
    ])
  }
];

/**
 * Air Support ability each Landing Craft unlocks (https://wiki.warframe.com/w/Landing_Craft – Air Support table).
 * Crafts missing here get a build warning; a craft in WFItems without components is simply "owned" (Liset, Skaut).
 */
export const LANDING_CRAFT_ABILITIES = {
  Liset: {
    name: 'Override',
    description: {
      cs: 'Ordis vyšle maják, který ruší lockdowny, resetuje alarmy a vypíná bezpečnostní kamery, dokud je aktivní.',
      en: 'Ordis sends a beacon that disables lockdowns, resets alarms and disables security cameras while it is active.'
    }
  },
  Mantis: {
    name: 'Med-Tower',
    description: {
      cs: 'Ordis postaví Med Tower, která při každé aktivaci vyléčí 100 zdraví; kdokoli ze squadu ji může použít až 25×.',
      en: 'Ordis deploys a Med Tower that heals 100 health per activation and can be used up to 25 times by anyone in the squad.'
    }
  },
  Nightwave: {
    name: 'Dreamers',
    description: {
      cs: 'Nora Night nasadí zařízení, které na 20 s uspí nepřátele do 10 m.',
      en: 'Nora Night deploys a device that puts enemies within 10 m to sleep for 20 seconds.'
    }
  },
  Parallax: {
    name: 'Orokin Eye',
    description: {
      cs: 'Zvýrazní vzácné suroviny a ložiska, Ayatan poklady, Syndicate medailony a další v okruhu 150 m.',
      en: 'Highlights rare resources and deposits, Ayatan Treasures, Syndicate Medallions and more within 150 m.'
    }
  },
  Scimitar: {
    name: 'Carpet Bomb',
    description: {
      cs: 'Ordis zahájí nálet – koberec bomb od tvé pozice k místu nasazení, každá za 250 Impact poškození.',
      en: 'Ordis launches an air strike of carpet bombs from your position to the target point, each dealing 250 Impact damage.'
    }
  },
  Skaut: {
    name: 'Kahl Beacon',
    description: {
      cs: 'Ordis aktivuje maják Skautu a na 5 minut přivolá Kahla-175 s Grattlerem a dvěma spojenci.',
      en: "Ordis activates the Skaut's beacon, summoning Kahl-175 with a Grattler and two allies for 5 minutes."
    }
  },
  Xiphos: {
    name: 'Sentry Gun',
    description: {
      cs: 'Ordis postaví střílnu, která pálí na nepřátele v okolí.',
      en: 'Ordis spawns a sentry turret that fires on nearby enemies.'
    }
  }
};
