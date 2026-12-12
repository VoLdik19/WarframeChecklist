/**
 * Baro Ki'Teer data from the Warframe wiki data module (https://wiki.warframe.com/w/Module:Baro/data):
 * price (fixed per item) and the date of the last visit that offered the item.
 * The module changes after every visit, so it is downloaded on each data build; when the wiki cannot be reached
 * the committed snapshot (scripts/baro-snapshot.json) is used, so builds never fail because of it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://wiki.warframe.com/w/Module:Baro/data?action=raw';
const SNAPSHOT = resolve(dirname(fileURLToPath(import.meta.url)), 'baro-snapshot.json');

/**
 * Parses the Lua table: `["Name"] = { CreditCost = …, DucatCost = …, OfferingDates = { "YYYY-MM-DD", … }, PcOfferingDates = { … } }`.
 * OfferingDates are the cross-platform visits, PcOfferingDates the older PC-only ones; the newest of both is the last visit.
 * Only items matching `keep(name, type)` are returned; `type` is the wiki item type ("Primed Mod (Rifle)", "Mod (Melee)", …).
 */
function parse(lua, keep) {
  const items = {};
  for (const [, name, body] of lua.matchAll(/\n\t\t\["([^"]+)"\] = \{([\s\S]*?)\n\t\t\}/g)) {
    const type = body.match(/\n\t\t\tType = "([^"]+)"/)?.[1] ?? '';
    if (!keep(name, type)) continue;
    const dates = [...body.matchAll(/\n\t\t\t(?:OfferingDates|PcOfferingDates) = \{([\s\S]*?)\n\t\t\t\}/g)].flatMap(([, list]) =>
      [...list.matchAll(/\d{4}-\d{2}-\d{2}/g)].map(([d]) => d)
    );
    const ducats = Number(body.match(/\n\t\t\tDucatCost = (\d+)/)?.[1]);
    const credits = Number(body.match(/\n\t\t\tCreditCost = (\d+)/)?.[1]);
    if (!ducats || !credits) continue;
    items[name] = { ducats, credits, lastVisit: dates.sort().at(-1) ?? null, type };
  }
  return items;
}

const readSnapshot = () => JSON.parse(readFileSync(SNAPSHOT, 'utf8'));

/** Prices and last visits of every mod Baro sells (Primed and normal ones), keyed by name. Fresh from the wiki, or the snapshot when that fails. */
export async function loadBaroData() {
  try {
    const response = await fetch(SOURCE, { headers: { 'User-Agent': 'WarframeChecklist-data-build' }, signal: AbortSignal.timeout(15_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const items = parse(await response.text(), (name, type) => name.startsWith('Primed ') || /\bMod\b/.test(type));
    if (Object.keys(items).length < 20) throw new Error('unexpected module format');
    writeFileSync(SNAPSHOT, `${JSON.stringify(items, null, 1)}\n`);
    return items;
  } catch (e) {
    console.warn(`[baro] wiki not reachable (${e.message}) – using the committed snapshot`);
    return readSnapshot();
  }
}
