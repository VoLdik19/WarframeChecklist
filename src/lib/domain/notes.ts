import { progress } from '#lib/stores/progress.svelte.ts';

/** Notes are progress entries of kind `note`: text and creation time live in `meta`, so they sync like the checklist. */
export interface Note {
  id: string;
  text: string;
  /** Creation time (ms); orders the tabs. The very first note (`main`) predates this field. */
  created: number;
  /** Name the user gave the tab; empty = default "Page N". */
  title: string;
}

/** Id of the first note – it does not need to exist yet, so a fresh user starts with an empty page. */
export const FIRST_NOTE_ID = 'main';

/** Stored notes, oldest first. */
export function listNotes(): Note[] {
  return progress
    .entriesOf('note')
    .map((e) => ({ id: e.key, text: e.meta?.text ?? '', created: Number(e.meta?.created ?? 0), title: e.meta?.title ?? '' }))
    .sort((a, b) => a.created - b.created || a.id.localeCompare(b.id));
}

/**
 * Kept even when empty (value 1), so a blank page stays as its own tab.
 * `title` left out keeps the stored one (the editor only knows the text).
 */
export function saveNote(note: Omit<Note, 'title'> & { title?: string }) {
  const title = (note.title ?? progress.meta('note', note.id)?.title ?? '').trim();
  return progress.set('note', note.id, 1, { text: note.text, created: String(note.created), ...(title ? { title } : {}) });
}

/** Renames a tab; an empty name goes back to the default "Page N". Keeps the stored text. */
export const renameNote = (note: Note, title: string) =>
  saveNote({ ...note, text: progress.meta('note', note.id)?.text ?? note.text, title: title.trim().slice(0, 40) });

export function createNote(): Note {
  const note = { id: `n-${Date.now().toString(36)}`, text: '', created: Date.now(), title: '' };
  void saveNote(note);
  return note;
}

export const deleteNote = (id: string) => progress.set('note', id, 0);

/** Name the user gave the tab, or null for the default "Page N". */
export const noteTitle = (note: Note): string | null => note.title || null;
