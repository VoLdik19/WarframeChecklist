<script lang="ts">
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
    <span class="block truncate text-[11px] leading-tight {RARITY_COLOR[mod.rarity] ?? 'text-slate-400'}">
      {mod.rarity} · <span class="text-slate-500">{typeLabel}</span>
    </span>
  {/snippet}
</TrackableTile>
