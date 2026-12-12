/**
 * Builds a slim, app-specific data bundle from the official @wfcd/items package.
 * Output: static/data/*.json (only the fields the app needs).
 */
import Items from '@wfcd/items';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBaroData } from './baro.mjs';
import { EXTRA_MASTERY, EXTRA_PRIMES, HELMINTH_ABILITIES, HELMINTH_EXCLUDED, ITEM_TABS, LANDING_CRAFT_ABILITIES, MOD_GROUPS, resolveTab } from './data-config.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'static/data');

const ITEM_CATEGORIES = [
  'Warframes',
  'Primary',
  'Secondary',
  'Melee',
  'Archwing',
  'Arch-Gun',
  'Arch-Melee',
  'Sentinels',
  'SentinelWeapons',
  'Pets',
  'Misc'
];

const slug = (value) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Strips in-game markup like <DT_SLASH_COLOR> from descriptions. */
const cleanText = (text = '') => text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const byName = (a, b) => a.name.localeCompare(b.name);

/** Groups entries by tab and keeps only non-empty tabs, in configured order. */
function toTabs(entries) {
  const grouped = new Map(ITEM_TABS.map((t) => [t.id, []]));
  for (const { tab, item } of entries) grouped.get(tab)?.push(item);
  return ITEM_TABS.filter((t) => grouped.get(t.id).length > 0).map((t) => ({
    ...t,
    items: grouped.get(t.id).sort(byName)
  }));
}

function uniqueByName(items) {
  const seen = new Set();
  return items.filter((i) => (seen.has(i.name) ? false : (seen.add(i.name), true)));
}

/**
 * Blueprint first (as in the in-game Foundry list), whole weapons the recipe uses (no ducat value) last,
 * the rest keeps the WFItems order.
 */
const partOrder = (p) => (p.name === 'Blueprint' ? 0 : p.ducats === null ? 2 : 1);
const blueprintFirst = (parts) => [...parts].sort((a, b) => partOrder(a) - partOrder(b));

/**
 * Parts of a prime item: tradeable prime parts (they have a ducat price) plus whole prime weapons the recipe
 * consumes – Akbronco Prime needs 2× Bronco Prime (WFItems lists the weapon twice, once per copy).
 */
const RELIC_TIERS = ['Lith', 'Meso', 'Neo', 'Axi', 'Requiem'];
/** Relic name → vaulted, from the "… Intact" relic items. */
const relicVaulted = new Map(
  new Items({ category: ['Relics'] })
    .filter((r) => r.name.endsWith(' Intact'))
    .map((r) => [r.name.replace(/ Intact$/, ''), Boolean(r.vaulted)])
);

/** Relics a part drops from (one entry per relic, not per refinement): unvaulted first, then Lith → Axi. */
function partRelics(component) {
  const relics = new Map();
  for (const drop of component.drops ?? []) {
    const match = /^((?:Lith|Meso|Neo|Axi|Requiem) \S+) Relic( \(|$)/.exec(drop.location ?? '');
    if (!match) continue;
    // The rarity of the part is the one in the Intact relic (no "(Radiant)" etc. suffix).
    const intact = match[2] === '';
    if (relics.has(match[1]) && !intact) continue;
    relics.set(match[1], { name: match[1], rarity: drop.rarity ?? null, vaulted: relicVaulted.get(match[1]) ?? true });
  }
  const tier = (r) => RELIC_TIERS.indexOf(r.name.split(' ')[0]);
  return [...relics.values()].sort(
    (a, b) => Number(a.vaulted) - Number(b.vaulted) || tier(a) - tier(b) || a.name.localeCompare(b.name, 'en', { numeric: true })
  );
}

function primeParts(item, itemId, primeNames) {
  const parts = [];
  for (const c of item.components) {
    const isWeapon = !c.primeSellingPrice && primeNames.has(c.name);
    if (!c.primeSellingPrice && !isWeapon) continue;
    const same = parts.find((p) => p.name === c.name);
    if (same) {
      same.required += c.itemCount ?? 1;
      continue;
    }
    parts.push({
      id: `${itemId}/${slug(c.name)}`,
      name: c.name,
      image: c.imageName ?? null,
      required: c.itemCount ?? 1,
      ducats: isWeapon ? null : c.primeSellingPrice,
      relics: isWeapon ? [] : partRelics(c)
    });
  }
  return blueprintFirst(parts);
}

function buildPrimes(items, extras) {
  const primes = uniqueByName(items.filter((i) => i.isPrime && i.components?.some((c) => c.primeSellingPrice)));
  const primeNames = new Set(primes.map((i) => i.name));
  const entries = [...primes.map((item) => ({ item, tab: resolveTab(item) })), ...extras]
    .map(({ item, tab }) => {
      if (!tab) return null;
      const itemId = slug(item.name);
      return {
        tab,
        item: {
          id: itemId,
          name: item.name,
          image: item.imageName ?? null,
          vaulted: Boolean(item.vaulted),
          parts: primeParts(item, itemId, primeNames)
        }
      };
    })
    .filter(Boolean);
  return toTabs(entries);
}

/** Mastery XP per rank: 200 for frames, companions, Archwings, Necramechs and K-Drives, 100 for weapons (wiki). */
const MASTERY_200 = new Set(['Warframes', 'Archwing', 'Pets', 'Sentinels']);
const masteryXp = (item) =>
  (MASTERY_200.has(item.category) || item.type === 'K-Drive Component' ? 200 : 100) * (item.maxLevelCap ?? 30);

function buildMastery(items) {
  // WFItems does not flag Amp prisms and the secondary Kitguns as masterable, though they give mastery (wiki).
  const extra = new Items({ category: ['Misc'] }).filter((i) => EXTRA_MASTERY.includes(i.name));
  for (const name of EXTRA_MASTERY) if (!extra.some((i) => i.name === name)) console.warn(`  ! extra mastery item "${name}" not found`);
  const masterable = uniqueByName([...items.filter((i) => i.masterable), ...extra]);
  const entries = masterable
    .map((item) => {
      const tab = EXTRA_MASTERY.includes(item.name) ? 'modular' : resolveTab(item);
      if (!tab) return null;
      return {
        tab,
        item: { id: slug(item.name), name: item.name, image: item.imageName ?? null, isPrime: Boolean(item.isPrime), xp: masteryXp(item) }
      };
    })
    .filter(Boolean);
  return toTabs(entries);
}

/**
 * Looks up a configured ability on the frame. For abilities missing from WFItems
 * (e.g. Orion's Astral Shell) the curated `fallbackDescription` from data-config is used.
 */
function resolveAbility(frameName, name, abilities, fallbackDescription = '') {
  const match = abilities.find((a) => a.name.toLowerCase() === name.toLowerCase());
  if (!match && !fallbackDescription) console.warn(`[helminth] "${name}" not in WFItems abilities of ${frameName}, no description`);
  // The configured name is the wiki spelling (WFItems has e.g. "Well Of Life"); WFItems only supplies the description.
  return { name, description: match?.description || fallbackDescription, source: null };
}

/**
 * Expands one warframe into Helminth entries: normally one, but an array in HELMINTH_ABILITIES
 * splits it into separately subsumable entries ("Sirius & Orion (Sirius)", "Sirius & Orion (Orion)").
 */
function helminthEntries(frame, abilities) {
  const configured = HELMINTH_ABILITIES[frame.name];
  const base = { image: frame.imageName ?? null, abilities };
  if (Array.isArray(configured)) {
    return configured.map(({ name, source, description }) => ({
      ...base,
      id: slug(`${frame.name} ${source}`),
      name: `${frame.name} (${source})`,
      grants: [resolveAbility(frame.name, name, abilities, description)]
    }));
  }
  return [
    {
      ...base,
      id: slug(frame.name),
      name: frame.name,
      grants: configured ? [resolveAbility(frame.name, configured, abilities)] : []
    }
  ];
}

function buildHelminth(items) {
  const frames = items.filter(
    (i) =>
      i.category === 'Warframes' &&
      i.productCategory === 'Suits' &&
      !i.isPrime &&
      !HELMINTH_EXCLUDED.includes(i.name)
  );
  return uniqueByName(frames)
    .sort(byName)
    .flatMap((frame) => {
      const abilities = (frame.abilities ?? []).map((a) => ({ name: a.name, description: cleanText(a.description) }));
      if (!(frame.name in HELMINTH_ABILITIES)) console.warn(`[helminth] no mapping for ${frame.name}`);
      return helminthEntries(frame, abilities);
    });
}

/** Display order of mod types inside a section. */
const MOD_TYPE_ORDER = ['Warframe', 'Aura', 'Primary', 'Rifle', 'Shotgun', 'Bow', 'Sniper', 'Secondary', 'Pistol', 'Melee', 'Companion'];
const typeRank = (type = '') => {
  const i = MOD_TYPE_ORDER.findIndex((t) => type.startsWith(t));
  return i === -1 ? MOD_TYPE_ORDER.length : i;
};

/**
 * Drop chances of a mod: the manual one from data-config, otherwise the matching WFItems drop locations
 * (official drop tables). Arbitration-style locations get their rotation ("A"/"B"/"C") as a label.
 */
function modChances(mod, manual, dropsFrom) {
  if (manual !== null) return [{ label: null, percent: manual }];
  if (!dropsFrom) return [];
  const seen = new Set();
  return (mod.drops ?? [])
    .filter((d) => dropsFrom.test(d.location))
    .map((d) => ({ label: d.location.match(/Rotation ([A-Z])$/)?.[1] ?? null, percent: d.chance }))
    .filter((c) => (seen.has(`${c.label}:${c.percent}`) ? false : (seen.add(`${c.label}:${c.percent}`), true)))
    .sort((a, b) => (a.label ?? '').localeCompare(b.label ?? ''));
}

const maxChance = (entry) => Math.max(0, ...entry.chances.map((c) => c.percent));

function buildMods(baroData) {
  const mods = uniqueByName(new Items({ category: ['Mods'] }).filter((m) => m.name && !/Riven/.test(m.type ?? '')));
  return MOD_GROUPS.map(({ match, baroMatch, sections = [], sectionOf, chanceOf, noteOf, dropsFromOf, note = null, dropsFrom = null, baro = false, expected, collapsibleSections = false, sectionLayout = 'columns', ...group }) => {
    // WFItems and the wiki differ in capitalisation ("Bane Of" / "Bane of").
    const baroByName = new Map(baro ? Object.entries(baroData).map(([name, info]) => [name.toLowerCase(), info]) : []);
    const baroOf = (mod) => baroByName.get(mod.name.toLowerCase()) ?? null;
    const sectionIndex = (id) => {
      const i = sections.findIndex((s) => s.id === id);
      return i === -1 ? sections.length : i;
    };
    const matches = baroMatch ? (m) => baroMatch(m, baroOf(m)) : match;
    const entries = mods.filter(matches).map((m) => ({
      id: slug(m.name),
      name: m.name,
      image: m.imageName ?? null,
      rarity: m.rarity ?? 'Common',
      type: m.type ?? '',
      section: sectionOf ? sectionOf(m) : null,
      chances: modChances(m, chanceOf?.(m) ?? null, dropsFromOf?.(m) ?? dropsFrom),
      baro: baroOf(m),
      note: baroOf(m) ? null : (noteOf?.(m) ?? note)
    }));
    for (const e of entries) if (sectionOf && !sections.some((s) => s.id === e.section)) console.warn(`[mods] ${group.id}: "${e.name}" has no section`);
    // Within a section: most likely drop first (like the wiki drop tables), then by type and name.
    entries.sort(
      (a, b) =>
        sectionIndex(a.section) - sectionIndex(b.section) ||
        maxChance(b) - maxChance(a) ||
        typeRank(a.type) - typeRank(b.type) ||
        a.name.localeCompare(b.name)
    );
    if (expected !== undefined && entries.length !== expected)
      console.warn(`[mods] ${group.id}: expected ${expected} mods from the wiki list, found ${entries.length} in WFItems`);
    // Only keep sections that actually contain mods (e.g. no "Archwing" heading for Corrupted).
    const usedSections = sections.filter((s) => entries.some((e) => e.section === s.id));
    return { ...group, collapsibleSections, sectionLayout, sections: usedSections, mods: entries };
  }).filter((g) => g.mods.length > 0);
}

/** Player Landing Crafts (WFItems type "Orbiter" under /Items/Ships/), with their Foundry parts and Air Support. */
function buildLandingCrafts(items) {
  const crafts = uniqueByName(items.filter((i) => i.type === 'Orbiter' && i.uniqueName?.startsWith('/Lotus/Types/Items/Ships/')));
  for (const name of Object.keys(LANDING_CRAFT_ABILITIES))
    if (!crafts.some((c) => c.name === name)) console.warn(`[landing-crafts] ${name} is not in WFItems`);
  return crafts.sort(byName).map((craft) => {
    const id = slug(craft.name);
    const ability = LANDING_CRAFT_ABILITIES[craft.name] ?? null;
    if (!ability) console.warn(`[landing-crafts] no Air Support ability for ${craft.name}`);
    return {
      id,
      name: craft.name,
      image: craft.imageName ?? null,
      ability,
      // Resources like Orokin Cell are not parts you collect.
      parts: (craft.components ?? [])
        .filter((c) => !/Orokin Cell/.test(c.name))
        .sort((a, b) => Number(b.name === 'Blueprint') - Number(a.name === 'Blueprint'))
        .map((c) => ({ id: `${id}/${slug(c.name)}`, name: c.name, image: c.imageName ?? null }))
    };
  });
}

/**
 * Trader stock (Baro Ki'Teer, Varzia) → what the app tracks, keyed by the last segment of the item path
 * (the worldstate lists "/Lotus/StoreItems/Powersuits/Wraith/SevagothPrime" for "/Lotus/Powersuits/Wraith/SevagothPrime").
 * A segment shared by two tracked items (Primed Magazine Warp and Primed Slip Magazine are both "WeaponClipMaxModExpert")
 * is keyed by the full item path instead, which the stock path matches once "/StoreItems" is dropped.
 * Values: "p:<prime id>", "m:<mod id>", "w:<mastery id>" (a weapon), "x:<mastery id>" (anything else) or "r:<relic name>".
 */
const WEAPON_CATEGORIES = new Set(['Primary', 'Secondary', 'Melee', 'Arch-Gun', 'Arch-Melee']);

function buildStoreIndex(primes, mastery, mods) {
  const ids = (tabs) => new Set(tabs.flatMap((tab) => tab.items.map((i) => i.id)));
  const kinds = [
    ['p', ids(primes)],
    ['m', new Set(mods.flatMap((g) => g.mods.map((m) => m.id)))],
    ['x', ids(mastery)]
  ];
  const index = {};
  const clashes = new Set();
  /** Full item paths per segment, so a clashing segment can be replaced by its full paths. */
  const paths = new Map();
  const add = (path, value) => {
    const key = path.split('/').pop();
    if (index[key] !== undefined && index[key] !== value) clashes.add(key);
    index[key] = value;
    paths.set(key, [...(paths.get(key) ?? []), [path, value]]);
  };
  for (const item of new Items()) {
    if (!item.uniqueName || !item.name) continue;
    if (item.category === 'Relics') {
      if (item.name.endsWith(' Intact')) add(item.uniqueName, `r:${item.name.replace(/ Intact$/, '')}`);
      continue;
    }
    const id = slug(item.name);
    const kind = kinds.find(([, set]) => set.has(id));
    if (!kind) continue;
    // Weapons are told apart from other mastery items (frames, sentinels), so Baro's card can list just weapons.
    const prefix = kind[0] === 'x' && WEAPON_CATEGORIES.has(item.category) ? 'w' : kind[0];
    add(item.uniqueName, `${prefix}:${id}`);
  }
  for (const key of clashes) {
    delete index[key];
    for (const [path, value] of paths.get(key)) index[path] = value;
  }
  if (clashes.size) console.log(`  store index: ${clashes.size} shared path endings keyed by full path`);
  return index;
}

function write(name, data) {
  writeFileSync(resolve(outDir, `${name}.json`), JSON.stringify(data));
  const count = Array.isArray(data) ? data.length : Object.keys(data).length;
  console.log(`  static/data/${name}.json (${count} top-level entries)`);
}

mkdirSync(outDir, { recursive: true });
const items = new Items({ category: ITEM_CATEGORIES });

console.log('Building local WFItems data bundle…');
// Prime items WFItems does not mark as prime (e.g. the Kavasa collar is a "Skin").
const extraPrimes = EXTRA_PRIMES.map(({ name, tab }) => {
  const item = new Items({ category: ['Skins'] }).find((i) => i.name === name);
  if (!item) console.warn(`  ! extra prime "${name}" not found in WFItems`);
  return item ? { item, tab } : null;
}).filter(Boolean);
const primes = buildPrimes(items, extraPrimes);
const mastery = buildMastery(items);
const mods = buildMods(await loadBaroData());
write('primes', primes);
write('mastery', mastery);
write('helminth', buildHelminth(items));
write('mods', mods);
write('store-index', buildStoreIndex(primes, mastery, mods));
write('landing-crafts', buildLandingCrafts(items));
write('meta', { generatedAt: new Date().toISOString() });
