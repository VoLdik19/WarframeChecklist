<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { resolve } from '$app/paths';
  import StatPanel from '#lib/components/ui/StatPanel.svelte';
  import StatTile from '#lib/components/ui/StatTile.svelte';
  import { masteryTabCompletion, sumCompletion } from '#lib/domain/summary.ts';
  import { estimateMastery, rankLabel } from '#lib/domain/mastery.ts';
  import { formatNumber } from '#lib/i18n/index.svelte.ts';
  import ProgressBar from '#lib/components/ui/ProgressBar.svelte';
  import MasterySources from '#lib/components/mastery/MasterySources.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const all = $derived(sumCompletion(data.tabs.map(masteryTabCompletion)));
  const estimate = $derived(estimateMastery(data.tabs));
</script>

<!-- Whole Codex first (full row), then one cell per category. -->
<StatPanel columns="sm:grid-cols-2 lg:grid-cols-4">
  <StatTile label={t('common.everythingTab')} {...all} href={resolve('/mastery/all')} class="col-span-full" />
  {#each data.tabs as tab (tab.id)}
    <StatTile label={tab.label} {...masteryTabCompletion(tab)} href={resolve('/mastery/[category]', { category: tab.id })} />
  {/each}
</StatPanel>

<!-- Rank you would have from the checked items, to compare with the game. -->
<section class="mt-4 rounded-xl border border-gold-500/30 bg-gold-500/5 p-4">
  <div class="flex flex-wrap items-baseline justify-between gap-2">
    <h2 class="text-sm font-semibold tracking-wider text-gold-400 uppercase">{t('mastery.rankTitle')}</h2>
    <p class="font-mono text-xs text-slate-400 tabular-nums">{formatNumber(estimate.xp)} XP</p>
  </div>
  <p class="my-1 text-3xl font-semibold text-slate-100">{rankLabel(estimate.rank)}</p>
  <ProgressBar percent={estimate.percent} size="sm" />
  <p class="mt-1.5 text-xs text-slate-400">
    {t('mastery.rankNext', { rank: rankLabel(estimate.rank + 1), xp: formatNumber(estimate.nextXp - estimate.xp) })}
  </p>
  <p class="mt-2 text-[11px] leading-snug text-slate-500">{t('mastery.rankNote')}</p>
  <h3 class="mt-4 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">{t('mastery.sourcesTitle')}</h3>
  <MasterySources />
</section>
