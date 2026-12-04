import { progress } from '#lib/stores/progress.svelte.ts';

/** Notes are progress entries of kind `note`: text and creation time live in `meta`, so they sync like the checklist. */
export interface Note {
  id: string;
  text: string;
  /** Creation time (ms); orders the tabs. The very first note (`main`) predates this field. */
  created: number;
}

/** Id of the first note – it does not need to exist yet, so a fresh user starts with an empty page. */
export const FIRST_NOTE_ID = 'main';

/** Stored notes, oldest first. */
export function listNotes(): Note[] {
  return progress
    .entriesOf('note')
    .map((e) => ({ id: e.key, text: e.meta?.text ?? '', created: Number(e.meta?.created ?? 0) }))
    .sort((a, b) => a.created - b.created || a.id.localeCompare(b.id));
}

/** Kept even when empty (value 1), so a blank page stays as its own tab. */
export const saveNote = (note: Note) =>
  progress.set('note', note.id, 1, { text: note.text, created: String(note.created) });

export function createNote(): Note {
  const note = { id: `n-${Date.now().toString(36)}`, text: '', created: Date.now() };
  void saveNote(note);
  return note;
}

export const deleteNote = (id: string) => progress.set('note', id, 0);

/** Tab label: first non-empty line, shortened. */
export function noteTitle(note: Note): string | null {
  const line = note.text.split('\n').find((l) => l.trim())?.trim() ?? '';
  return line ? (line.length > 24 ? `${line.slice(0, 23)}…` : line) : null;
}
