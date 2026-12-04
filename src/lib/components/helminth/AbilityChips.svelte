<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  interface Props {
    /** One entry per ability – a frame granting two abilities appears twice. */
    abilities: { key: string; ability: string; frame: string }[];
    /** Heading; defaults to the Helminth one. */
    title?: string;
  }

  let { abilities, title }: Props = $props();
</script>

{#if abilities.length > 0}
  <div class="mb-4 rounded-xl border border-void-700 bg-void-900/80 p-4">
    <h2 class="mb-2 text-sm font-semibold tracking-wider text-gold-400 uppercase">
      {title ?? t('helminth.availableAbilities')} <span class="text-slate-500">({abilities.length})</span>
    </h2>
    <ul class="flex flex-wrap gap-2">
      {#each abilities as entry (entry.key)}
        <li class="rounded-full bg-void-800 px-3 py-1 text-xs text-slate-200">
          {entry.ability} <span class="text-slate-500">· {entry.frame}</span>
        </li>
      {/each}
    </ul>
  </div>
{/if}
