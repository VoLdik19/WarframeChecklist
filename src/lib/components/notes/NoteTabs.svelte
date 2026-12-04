<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { FIRST_NOTE_ID, createNote, deleteNote, listNotes, noteTitle, renameNote, type Note } from '#lib/domain/notes.ts';
  import Icon from '#lib/components/ui/Icon.svelte';
  import NotePad from './NotePad.svelte';

  const stored = $derived(listNotes());
  /** With nothing saved yet there is still one (unsaved) empty page to write on. */
  const notes = $derived<Note[]>(stored.length > 0 ? stored : [{ id: FIRST_NOTE_ID, text: '', created: 0, title: '' }]);

  let selectedId = $state<string | null>(null);
  /** Falls back to the first note when the selected one was deleted (or on another device). */
  const active = $derived(notes.find((n) => n.id === selectedId) ?? notes[0]);

  function add() {
    selectedId = createNote().id;
  }

  const label = (note: Note) => noteTitle(note) ?? t('notes.untitledNumber', { number: notes.indexOf(note) + 1 });

  /** Tab being renamed and the name typed so far. */
  let renamingId = $state<string | null>(null);
  let draft = $state('');

  function startRename(note: Note) {
    renamingId = note.id;
    draft = noteTitle(note) ?? '';
  }

  function finishRename(note: Note, save: boolean) {
    if (renamingId !== note.id) return;
    renamingId = null;
    if (save && draft.trim() !== (noteTitle(note) ?? '')) void renameNote(note, draft);
  }

  /** Puts the cursor in the name field and selects it, ready to type over. */
  function focusSelect(input: HTMLInputElement) {
    input.focus();
    input.select();
  }

  function remove(note: Note) {
    if (note.text.trim() && !confirm(t('notes.confirmDelete', { title: label(note) }))) return;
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
      {#if renamingId === note.id}
        <input
          bind:value={draft}
          use:focusSelect
          maxlength="40"
          aria-label={t('notes.rename')}
          placeholder={t('notes.untitledNumber', { number: i + 1 })}
          onkeydown={(e) => {
            if (e.key === 'Enter') finishRename(note, true);
            if (e.key === 'Escape') finishRename(note, false);
          }}
          onblur={() => finishRename(note, true)}
          class="w-40 rounded-md bg-void-800 px-2 py-1 text-sm text-slate-100 focus:outline-none"
        />
      {:else}
        <button
          type="button"
          role="tab"
          aria-selected={selected}
          onclick={() => (selectedId = note.id)}
          ondblclick={() => startRename(note)}
          title={t('notes.renameHint')}
          class="max-w-56 truncate py-1.5 pr-1 pl-3"
        >
          {label(note)}
        </button>
        <button
          type="button"
          onclick={() => startRename(note)}
          aria-label={t('notes.rename')}
          title={t('notes.rename')}
          class="grid size-6 place-items-center rounded text-slate-500 hover:bg-void-800 hover:text-gold-300"
        >
          <Icon name="pencil" class="size-3.5" />
        </button>
      {/if}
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
