<script lang="ts">
  import { formatNumber, i18n, t, tr } from '#lib/i18n/index.svelte.ts';
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { ModEntry } from '#lib/types/items.ts';
  import { rarityColor } from '#lib/components/mods/rarity.ts';

  interface Props {
    mod: ModEntry;
  }

  let { mod }: Props = $props();

  /** Daily Tribute rewards are not bought, so they are a muted silver badge instead of gold price text. */
  const DAILY_TRIBUTE = 'Daily Tribute';
  const percent = (value: number) => `${value.toLocaleString(i18n.intl, { minimumFractionDigits: 2 })} %`;
  /** Baro visits start on Fridays; the wiki stores the day as YYYY-MM-DD. */
  const lastVisit = $derived(
    mod.baro?.lastVisit ? new Date(`${mod.baro.lastVisit}T12:00:00Z`).toLocaleDateString(i18n.intl, { day: 'numeric', month: 'numeric', year: 'numeric' }) : null
  );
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
<TrackableTile
  compact
  name={mod.name}
  nameColor={rarityColor(mod)}
  wikiName={mod.name}
  checked={progress.has('mod', mod.id)} onToggle={() => progress.toggle('mod', mod.id)}>
  <!--
    Drop chance / price / badge sits right of the name (wraps under it on narrow tiles).
    Baro mods have two values, so they keep a fixed layout instead: price on line 2, last visit on line 3.
  -->
  {#snippet aside()}
    {#if !mod.baro && extra}
      <span
        class="text-[11px] leading-tight font-medium tabular-nums {mod.chances.length > 0
          ? 'text-slate-400'
          : mod.note === DAILY_TRIBUTE
            ? 'rounded bg-slate-400/15 px-1.5 text-[10px] tracking-wide text-slate-400 uppercase ring-1 ring-slate-400/30'
            : 'text-gold-300/80'}">{extra}</span
      >
    {/if}
  {/snippet}
  {#snippet subtitle()}
    {#if mod.baro}
      <span class="mt-1 flex items-baseline gap-2 text-[11px] leading-tight font-medium tabular-nums">
        <span class="text-gold-300">{formatNumber(mod.baro.ducats)} d</span>
        <span class="text-sky-300">{formatNumber(mod.baro.credits)} c</span>
      </span>
    {/if}
    {#if lastVisit}
      <span class="mt-0.5 block text-[10px] leading-tight text-slate-500">{t('mods.lastBaroVisit', { date: lastVisit })}</span>
    {/if}
  {/snippet}
</TrackableTile>
