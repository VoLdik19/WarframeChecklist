<script lang="ts" generics="T extends { id: string }">
  import type { Snippet } from 'svelte';
  import { t } from '#lib/i18n/index.svelte.ts';

  interface Props {
    items: T[];
    emptyText?: string;
    item: Snippet<[T]>;
    /** Tailwind grid-cols classes incl. the base one – defaults to a responsive grid. */
    columns?: string;
    /** Tighter spacing between tiles. */
    dense?: boolean;
  }

  let {
    items,
    emptyText = t('common.nothingHere'),
    item,
    columns = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    dense = false
  }: Props = $props();
</script>

{#if items.length === 0}
  <p class="rounded-lg border border-dashed border-void-700 p-6 text-center text-sm text-slate-500">{emptyText}</p>
{:else}
  <ul class="grid {dense ? 'gap-1.5' : 'gap-2'} {columns}">
    {#each items as entry (entry.id)}
      <!-- data-focus-id: target of "?focus=<id>" links (lib/stores/focus.svelte.ts). -->
      <li data-focus-id={entry.id} class="scroll-mt-24 rounded-xl">{@render item(entry)}</li>
    {/each}
  </ul>
{/if}
