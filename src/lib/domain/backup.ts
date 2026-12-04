import { entriesToUpload } from '#lib/services/progress/connectProgress.ts';
import { progress } from '#lib/stores/progress.svelte.ts';
import { PROGRESS_KINDS, type ProgressEntry, type ProgressKind } from '#lib/types/progress.ts';

const APP = 'warframe-checklist';
const VERSION = 1;

interface BackupFile {
  app: typeof APP;
  version: number;
  exported: string;
  entries: ProgressEntry[];
}

/** Downloads all progress (checkmarks, counts, notes) as a JSON file. */
export function downloadBackup() {
  const file: BackupFile = { app: APP, version: VERSION, exported: new Date().toISOString(), entries: progress.all() };
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), {
    href: url,
    download: `warframe-checklist-${new Date().toISOString().slice(0, 10)}.json`
  });
  link.click();
  URL.revokeObjectURL(url);
}

const isEntry = (e: unknown): e is ProgressEntry => {
  if (!e || typeof e !== 'object') return false;
  const { kind, key, value, meta } = e as Record<string, unknown>;
  return (
    PROGRESS_KINDS.includes(kind as ProgressKind) &&
    typeof key === 'string' &&
    key.length > 0 &&
    typeof value === 'number' &&
    value > 0 &&
    (meta == null || (typeof meta === 'object' && Object.values(meta).every((v) => typeof v === 'string')))
  );
};

/**
 * Reads a backup file and adds what is missing. Nothing is removed or overwritten:
 * existing checkmarks stay, and a note whose text differs is added as a new page.
 * Returns the number of added entries; throws on a file that is not a backup.
 */
export async function importBackup(file: File): Promise<number> {
  let data: Partial<BackupFile>;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error('invalid');
  }
  if (data?.app !== APP || !Array.isArray(data.entries)) throw new Error('invalid');
  const added = entriesToUpload(
    data.entries.filter(isEntry).map(({ kind, key, value, meta }) => ({ kind, key, value, meta: meta ?? null })),
    progress.all()
  );
  if (added.length > 0) await progress.addMany(added);
  return added.length;
}
