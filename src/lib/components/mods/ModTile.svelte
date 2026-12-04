<script lang="ts">
  import { i18n } from '#lib/i18n/index.svelte.ts';
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry } from '#lib/types/items.ts';

  interface Props {
    mod: ModEntry;
  }

  let { mod }: Props = $props();

  const RARITY_COLOR: Record<string, string> = {
    Common: 'text-amber-600',
    Uncommon: 'text-slate-300',
    Rare: 'text-gold-300',
    Legendary: 'text-violet-300'
  };
  /** "Shotgun Mod" → "Shotgun" – the word "Mod" is redundant on the Mods page. */
  const typeLabel = $derived(mod.type.replace(/ Mod$/, ''));
</script>

<!-- Text-only compact tile: mods are recognised by name, images only cost space and bandwidth. -->
<TrackableTile compact name={mod.name} wikiName={mod.name} checked={progress.has('mod', mod.id)} onToggle={() => progress.toggle('mod', mod.id)}>
  {#snippet subtitle()}
    <span class="flex items-baseline gap-2 text-[11px] leading-tight">
      <span class="min-w-0 truncate {RARITY_COLOR[mod.rarity] ?? 'text-slate-400'}">
        {mod.rarity} · <span class="text-slate-500">{typeLabel}</span>
      </span>
      {#if mod.chance !== null}
        <span class="ml-auto shrink-0 font-medium text-slate-400 tabular-nums">{mod.chance.toLocaleString(i18n.intl, { minimumFractionDigits: 2 })} %</span>
      {/if}
    </span>
  {/snippet}
</TrackableTile>
