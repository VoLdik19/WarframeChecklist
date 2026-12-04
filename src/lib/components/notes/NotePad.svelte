<script lang="ts">
  import { onDestroy } from 'svelte';
  import { t } from '#lib/i18n/index.svelte.ts';
  import { saveNote, type Note } from '#lib/domain/notes.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';

  interface Props {
    /** The note being edited; the parent re-creates this component when switching notes. */
    note: Note;
  }

  let { note }: Props = $props();
  const SAVE_DELAY_MS = 700;

  // Which note this editor writes to is fixed when it is created: while switching tabs the `note` prop already points
  // at the newly selected note, and the final save on destroy must still go to this one.
  // svelte-ignore state_referenced_locally
  const { id, created } = note;
  // svelte-ignore state_referenced_locally – the initial text only; later outside changes come through the effect.
  let text = $state(note.text);
  let dirty = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  // Take over text loaded later (e.g. after signing in) unless the user is in the middle of typing.
  $effect(() => {
    const value = note.text;
    if (!dirty && note.id === id) text = value;
  });

  function save() {
    clearTimeout(timer);
    timer = undefined;
    if (!dirty) return;
    dirty = false;
    void saveNote({ id, created, text });
  }

  function onInput() {
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(save, SAVE_DELAY_MS);
  }

  onDestroy(save);
</script>

<svelte:window onbeforeunload={save} />

<div class="rounded-xl border border-void-700 bg-void-900/80 focus-within:border-gold-500/50">
  <textarea
    bind:value={text}
    oninput={onInput}
    onblur={save}
    aria-label={t('notes.label')}
    placeholder={t('notes.placeholder')}
    spellcheck="false"
    class="block min-h-[60vh] w-full resize-y rounded-xl bg-transparent p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
  ></textarea>
  <div class="flex justify-between border-t border-void-700 px-4 py-2 text-xs text-slate-500">
    <span>{dirty || progress.status === 'saving' ? t('notes.saving') : t('notes.saved', { storage: t(progress.storageLabel) })}</span>
    <span class="tabular-nums">{t('notes.chars', { count: text.length })}</span>
  </div>
</div>
