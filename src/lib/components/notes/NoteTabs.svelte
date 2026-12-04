<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { FIRST_NOTE_ID, createNote, deleteNote, listNotes, noteTitle, type Note } from '#lib/domain/notes.ts';
  import NotePad from './NotePad.svelte';

  const stored = $derived(listNotes());
  /** With nothing saved yet there is still one (unsaved) empty page to write on. */
  const notes = $derived<Note[]>(stored.length > 0 ? stored : [{ id: FIRST_NOTE_ID, text: '', created: 0 }]);

  let selectedId = $state<string | null>(null);
  /** Falls back to the first note when the selected one was deleted (or on another device). */
  const active = $derived(notes.find((n) => n.id === selectedId) ?? notes[0]);

  function add() {
    selectedId = createNote().id;
  }

  function remove(note: Note) {
    if (note.text.trim() && !confirm(t('notes.confirmDelete', { title: noteTitle(note) ?? t('notes.untitled') }))) return;
    const index = notes.indexOf(note);
    void deleteNote(note.id);
    if (note.id === active.id) selectedId = notes[index - 1]?.id ?? notes[index + 1]?.id ?? null;
  }
</script>

<div class="mb-3 flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label={t('notes.tabsLabel')}>
  {#each notes as note, i (note.id)}
    {@const selected = note.id === active.id}
    <div
      class="group flex shrink-0 items-center rounded-lg border text-sm transition {selected
        ? 'border-gold-500/60 bg-gold-500/10 text-gold-300'
        : 'border-void-700 bg-void-900 text-slate-400 hover:border-gold-500/40 hover:text-slate-200'}"
    >
      <button type="button" role="tab" aria-selected={selected} onclick={() => (selectedId = note.id)} class="max-w-56 truncate py-1.5 pr-1 pl-3">
        {noteTitle(note) ?? t('notes.untitledNumber', { number: i + 1 })}
      </button>
      {#if notes.length > 1}
        <button
          type="button"
          onclick={() => remove(note)}
          aria-label={t('notes.delete')}
          title={t('notes.delete')}
          class="mr-1 grid size-6 place-items-center rounded text-slate-500 hover:bg-void-800 hover:text-rose-400"
        >
          ×
        </button>
      {:else}
        <span class="w-2"></span>
      {/if}
    </div>
  {/each}
  <button
    type="button"
    onclick={add}
    class="shrink-0 rounded-lg border border-dashed border-void-700 px-3 py-1.5 text-sm text-gold-400 hover:border-gold-500/60 hover:bg-void-800"
  >
    + {t('notes.new')}
  </button>
</div>

{#key active.id}
  <NotePad note={active} />
{/key}
