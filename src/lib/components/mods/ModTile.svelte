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
  /** Daily Tribute milestones offering the mod (wiki): choices at days 200, 400, 600 and 900; Sure Footed from day 400. */
  const TRIBUTE_DAYS: Record<string, string> = { 'Primed Sure Footed': '400, 600, 900' };
  const tributeDays = $derived(TRIBUTE_DAYS[mod.name] ?? '200, 400, 600, 900');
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
    {#if !mod.baro && extra && mod.note !== DAILY_TRIBUTE}
      <span
        class="text-[11px] leading-tight font-medium tabular-nums {mod.chances.length > 0
          ? 'text-slate-400'
          : 'text-gold-300/80'}">{extra}</span
      >
    {/if}
  {/snippet}
  {#snippet subtitle()}
    {#if mod.baro}
      <span class="mt-1 flex h-4 items-center gap-2 text-[11px] leading-none font-medium tabular-nums">
        <span class="text-gold-300">{formatNumber(mod.baro.ducats)} d</span>
        <span class="text-sky-300">{formatNumber(mod.baro.credits)} c</span>
      </span>
    {/if}
    {#if lastVisit}
      <span class="mt-0.5 block h-3.5 text-[10px] leading-3.5 text-slate-500">{t('mods.lastBaroVisit', { date: lastVisit })}</span>
    {/if}
    {#if mod.note === DAILY_TRIBUTE}
      <!-- Same three lines as a Baro tile (name, badge, where it comes from), so all Primed tiles match. -->
      <span class="mt-1 flex h-4 items-center">
        <span class="rounded bg-slate-400/15 px-1.5 text-[10px] leading-tight font-medium tracking-wide text-slate-400 uppercase ring-1 ring-slate-400/30">{DAILY_TRIBUTE}</span>
      </span>
      <span class="mt-0.5 block h-3.5 text-[10px] leading-3.5 text-slate-500">{t('mods.dailyTributeHint', { days: tributeDays })}</span>
    {/if}
  {/snippet}
</TrackableTile>
