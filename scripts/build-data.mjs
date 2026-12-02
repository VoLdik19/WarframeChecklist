/**
 * Builds a slim, app-specific data bundle from the official @wfcd/items package.
 * Output: static/data/*.json (only the fields the app needs).
 */
import Items from '@wfcd/items';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HELMINTH_ABILITIES, HELMINTH_EXCLUDED, ITEM_TABS, MOD_GROUPS, resolveTab } from './data-config.mjs';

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

function buildPrimes(items) {
  const primes = uniqueByName(items.filter((i) => i.isPrime && i.components?.some((c) => c.primeSellingPrice)));
  const entries = primes
    .map((item) => {
      const tab = resolveTab(item);
      if (!tab) return null;
      const itemId = slug(item.name);
      return {
        tab,
        item: {
          id: itemId,
          name: item.name,
          image: item.imageName ?? null,
          vaulted: Boolean(item.vaulted),
          parts: item.components
            .filter((c) => c.primeSellingPrice)
            .map((c) => ({
              id: `${itemId}/${slug(c.name)}`,
              name: c.name,
              image: c.imageName ?? null,
              required: c.itemCount ?? 1,
              ducats: c.primeSellingPrice
            }))
        }
      };
    })
    .filter(Boolean);
  return toTabs(entries);
}

function buildMastery(items) {
  const masterable = uniqueByName(items.filter((i) => i.masterable));
  const entries = masterable
    .map((item) => {
      const tab = resolveTab(item);
      if (!tab) return null;
      return {
        tab,
        item: { id: slug(item.name), name: item.name, image: item.imageName ?? null, isPrime: Boolean(item.isPrime) }
      };
    })
    .filter(Boolean);
  return toTabs(entries);
}

/**
 * Normalises a HELMINTH_ABILITIES entry to [{ name, description, source }].
 * Abilities missing from WFItems (e.g. Orion's Astral Shell) are kept with an empty description.
 */
function resolveGrants(frameName, configured, abilities) {
  if (!configured) return [];
  const entries = typeof configured === 'string' ? [{ name: configured, source: null }] : configured;
  return entries.map(({ name, source = null }) => {
    const match = abilities.find((a) => a.name.toLowerCase() === name.toLowerCase());
    if (!match) console.warn(`[helminth] "${name}" not in WFItems abilities of ${frameName}, kept without description`);
    return { name: match?.name ?? name, description: match?.description ?? '', source };
  });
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
    .map((frame) => {
      const abilities = (frame.abilities ?? []).map((a) => ({ name: a.name, description: cleanText(a.description) }));
      if (!(frame.name in HELMINTH_ABILITIES)) console.warn(`[helminth] no mapping for ${frame.name}`);
      return {
        id: slug(frame.name),
        name: frame.name,
        image: frame.imageName ?? null,
        grants: resolveGrants(frame.name, HELMINTH_ABILITIES[frame.name], abilities),
        abilities
      };
    });
}

function buildMods() {
  const mods = uniqueByName(new Items({ category: ['Mods'] }).filter((m) => m.name && !/Riven/.test(m.type ?? '')));
  return MOD_GROUPS.map(({ match, ...group }) => ({
    ...group,
    mods: mods
      .filter(match)
      .sort(byName)
      .map((m) => ({
        id: slug(m.name),
        name: m.name,
        image: m.imageName ?? null,
        rarity: m.rarity ?? 'Common',
        type: m.type ?? ''
      }))
  })).filter((g) => g.mods.length > 0);
}

function write(name, data) {
  writeFileSync(resolve(outDir, `${name}.json`), JSON.stringify(data));
  const count = Array.isArray(data) ? data.length : Object.keys(data).length;
  console.log(`  static/data/${name}.json (${count} top-level entries)`);
}

mkdirSync(outDir, { recursive: true });
const items = new Items({ category: ITEM_CATEGORIES });

console.log('Building local WFItems data bundle…');
write('primes', buildPrimes(items));
write('mastery', buildMastery(items));
write('helminth', buildHelminth(items));
write('mods', buildMods());
write('meta', { generatedAt: new Date().toISOString() });
