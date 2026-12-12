<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { FIRST_NOTE_ID, createNote, deleteNote, listNotes, noteTitle, renameNote, reorderNotes, type Note } from '#lib/domain/notes.ts';
  import NotePad from './NotePad.svelte';

  const stored = $derived(listNotes());
  /** With nothing saved yet there is still one (unsaved) empty page to write on. */
  const saved = $derived<Note[]>(stored.length > 0 ? stored : [{ id: FIRST_NOTE_ID, text: '', created: 0, title: '' }]);

  /** Tab order while a tab is being dragged (ids); null = the saved order. */
  let dragOrder = $state<string[] | null>(null);
  const notes = $derived(
    dragOrder ? dragOrder.map((id) => saved.find((n) => n.id === id)).filter((n): n is Note => n !== undefined) : saved
  );

  /** The last opened page is remembered on this device. */
  const LAST_NOTE_KEY = 'wfcomp.lastNote';
  let selectedId = $state<string | null>(typeof localStorage === 'undefined' ? null : localStorage.getItem(LAST_NOTE_KEY));
  /** Falls back to the first note when the selected one was deleted (or on another device). */
  const active = $derived(notes.find((n) => n.id === selectedId) ?? notes[0]);

  $effect(() => {
    try {
      localStorage.setItem(LAST_NOTE_KEY, active.id);
    } catch {
      // Private mode without storage – the page just isn't remembered.
    }
  });

  /*
   * Reordering: press a tab and move it (mouse), or hold it for a moment and then move (touch, so a swipe still
   * scrolls the tab strip). The order is saved once the tab is let go.
   */
  const HOLD_MS = 300;
  const MOVE_PX = 6;
  let press: { id: string; pointerId: number; x: number; y: number; el: HTMLElement; timer: number } | null = null;
  let draggingId = $state<string | null>(null);
  /** Swallows the click that follows a drag, so dropping a tab doesn't also select it. */
  let justDragged = false;
  let strip: HTMLDivElement;

  function pointerDown(e: PointerEvent, note: Note) {
    justDragged = false;
    if (e.button !== 0 || renamingId || (e.target as Element).closest('[data-no-drag]')) return;
    const el = e.currentTarget as HTMLElement;
    press = {
      id: note.id,
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      el,
      timer: e.pointerType === 'mouse' ? 0 : window.setTimeout(() => startDrag(), HOLD_MS)
    };
  }

  function startDrag() {
    if (!press) return;
    draggingId = press.id;
    dragOrder = saved.map((n) => n.id);
    press.el.setPointerCapture(press.pointerId);
    navigator.vibrate?.(10);
  }

  function pointerMove(e: PointerEvent) {
    if (!press || e.pointerId !== press.pointerId) return;
    if (!draggingId) {
      const moved = Math.hypot(e.clientX - press.x, e.clientY - press.y) > MOVE_PX;
      if (!moved) return;
      // A touch that moves before the hold is a scroll; a mouse that moves is a drag.
      if (e.pointerType === 'mouse') startDrag();
      else return cancelPress();
    }
    if (!dragOrder) return;
    const others = [...strip.querySelectorAll<HTMLElement>('[data-note-id]')].filter((el) => el.dataset.noteId !== draggingId);
    const index = others.filter((el) => {
      const rect = el.getBoundingClientRect();
      return e.clientX > rect.left + rect.width / 2;
    }).length;
    const order = dragOrder.filter((id) => id !== draggingId);
    order.splice(index, 0, draggingId!);
    if (order.join() !== dragOrder.join()) dragOrder = order;
  }

  function pointerUp() {
    if (draggingId && dragOrder) {
      const changed = dragOrder.join() !== saved.map((n) => n.id).join();
      if (changed) reorderNotes(notes);
      justDragged = true;
    }
    cancelPress();
  }

  function cancelPress() {
    if (press?.timer) clearTimeout(press.timer);
    press = null;
    draggingId = null;
    dragOrder = null;
  }

  /** While a held tab is dragged on touch, the strip must not scroll (needs a non-passive listener). */
  function blockScrollWhileDragging(node: HTMLElement) {
    const onTouchMove = (e: TouchEvent) => {
      if (draggingId) e.preventDefault();
    };
    node.addEventListener('touchmove', onTouchMove, { passive: false });
    return { destroy: () => node.removeEventListener('touchmove', onTouchMove) };
  }

  function add() {
    selectedId = createNote().id;
  }

  /** Untitled pages are numbered by creation, so a page keeps its name when the tabs are reordered. */
  const byCreation = $derived([...saved].sort((a, b) => a.created - b.created || a.id.localeCompare(b.id)).map((n) => n.id));
  const number = (note: Note) => byCreation.indexOf(note.id) + 1;
  const label = (note: Note) => noteTitle(note) ?? t('notes.untitledNumber', { number: number(note) });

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

<div
  bind:this={strip}
  use:blockScrollWhileDragging
  class="mb-3 flex items-center gap-2 overflow-x-auto pb-1"
  role="tablist"
  aria-label={t('notes.tabsLabel')}
>
  {#each notes as note (note.id)}
    {@const selected = note.id === active.id}
    <div
      data-note-id={note.id}
      role="presentation"
      onpointerdown={(e) => pointerDown(e, note)}
      onpointermove={pointerMove}
      onpointerup={pointerUp}
      onpointercancel={cancelPress}
      oncontextmenu={(e) => draggingId && e.preventDefault()}
      class="group flex shrink-0 items-center rounded-lg border text-sm transition select-none [-webkit-touch-callout:none] {draggingId === note.id
        ? 'z-10 cursor-grabbing border-gold-500 bg-void-800 text-gold-300 shadow-lg shadow-black/40'
        : selected
          ? 'border-gold-500/60 bg-gold-500/10 text-gold-300'
          : 'border-void-700 bg-void-900 text-slate-400 hover:border-gold-500/40 hover:text-slate-200'}"
    >
      {#if renamingId === note.id}
        <input
          bind:value={draft}
          use:focusSelect
          maxlength="40"
          aria-label={t('notes.rename')}
          placeholder={t('notes.untitledNumber', { number: number(note) })}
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
          onclick={() => {
            if (justDragged) justDragged = false;
            else selectedId = note.id;
          }}
          ondblclick={() => startRename(note)}
          title={t('notes.renameHint')}
          class="max-w-56 truncate py-1.5 pr-1 pl-3"
        >
          {label(note)}
        </button>
      {/if}
      {#if notes.length > 1}
        <button
          type="button"
          data-no-drag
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
