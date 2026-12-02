<script lang="ts" generics="T extends { id: string }">
  import type { Snippet } from 'svelte';

  interface Props {
    items: T[];
    emptyText?: string;
    item: Snippet<[T]>;
    /** Tailwind grid columns – defaults to a dense responsive grid. */
    columns?: string;
  }

  let { items, emptyText = 'Nic tu není.', item, columns = 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' }: Props = $props();
</script>

{#if items.length === 0}
  <p class="rounded-lg border border-dashed border-void-700 p-6 text-center text-sm text-slate-500">{emptyText}</p>
{:else}
  <ul class="grid grid-cols-1 gap-2 {columns}">
    {#each items as entry (entry.id)}
      <li>{@render item(entry)}</li>
    {/each}
  </ul>
{/if}
