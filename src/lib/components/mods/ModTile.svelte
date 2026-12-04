<script lang="ts">
  import { formatNumber, i18n, tr } from '#lib/i18n/index.svelte.ts';
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry } from '#lib/types/items.ts';

  interface Props {
    mod: ModEntry;
    /** Heading of the section the tile sits in; the mod type is hidden when it just repeats it ("Melee" under Melee). */
    sectionLabel?: string;
  }

  let { mod, sectionLabel }: Props = $props();

  const RARITY_COLOR: Record<string, string> = {
    Common: 'text-amber-600',
    Uncommon: 'text-slate-300',
    Rare: 'text-gold-300',
    Legendary: 'text-violet-300'
  };
  /** "Shotgun Mod" → "Shotgun" – the word "Mod" is redundant on the Mods page. */
  const typeLabel = $derived(mod.type.replace(/ Mod$/, ''));
  const showType = $derived(typeLabel.toLowerCase() !== sectionLabel?.toLowerCase());
  /** Daily Tribute rewards are not bought, so they are a muted silver badge instead of gold price text. */
  const DAILY_TRIBUTE = 'Daily Tribute';
  const percent = (value: number) => `${value.toLocaleString(i18n.intl, { minimumFractionDigits: 2 })} %`;
  /** "22,22 %", or per rotation "A 2,00 % · B 2,50 %"; a price/condition note when there is no chance. */
  const extra = $derived(
    mod.chances.length > 0
      ? mod.chances.map((c) => (c.label ? `${c.label} ${percent(c.percent)}` : percent(c.percent))).join(' · ')
      : mod.note
        ? tr(mod.note)
        : null
  );
</script>

<!-- Text-only compact tile: mods are recognised by name, images only cost space and bandwidth. -->
<TrackableTile compact name={mod.name} wikiName={mod.name} checked={progress.has('mod', mod.id)} onToggle={() => progress.toggle('mod', mod.id)}>
  {#snippet subtitle()}
    <span class="flex flex-wrap items-baseline gap-x-2 text-[11px] leading-tight">
      <span class="max-w-full shrink-0 truncate {RARITY_COLOR[mod.rarity] ?? 'text-slate-400'}">
        {mod.rarity}{#if showType}&nbsp;· <span class="text-slate-500">{typeLabel}</span>{/if}
      </span>
      {#if mod.baro}
        <span class="ml-auto shrink-0 font-medium tabular-nums" title="Baro Ki'Teer">
          <span class="text-gold-300">{formatNumber(mod.baro.ducats)} d</span>
          <span class="text-sky-300">{formatNumber(mod.baro.credits)} c</span>
        </span>
      {:else if extra}
        <span class="ml-auto shrink-0 font-medium tabular-nums {mod.chances.length > 0 ? 'text-slate-400' : mod.note === DAILY_TRIBUTE ? 'rounded bg-slate-400/15 px-1.5 text-[10px] tracking-wide text-slate-400 uppercase ring-1 ring-slate-400/30' : 'text-gold-300/80'}">{extra}</span>
      {/if}
    </span>
  {/snippet}
</TrackableTile>
