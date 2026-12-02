<script lang="ts">
  interface Props {
    abilities: { frame: string; ability: string }[];
  }

  let { abilities }: Props = $props();
</script>

{#if abilities.length > 0}
  <div class="mb-4 rounded-xl border border-void-700 bg-void-900/80 p-4">
    <h2 class="mb-2 text-sm font-semibold tracking-wider text-gold-400 uppercase">Dostupné Helminth schopnosti</h2>
    <ul class="flex flex-wrap gap-2">
      {#each abilities as entry (entry.frame)}
        <li class="rounded-full bg-void-800 px-3 py-1 text-xs text-slate-200">
          {entry.ability} <span class="text-slate-500">({entry.frame})</span>
        </li>
      {/each}
    </ul>
  </div>
{/if}
