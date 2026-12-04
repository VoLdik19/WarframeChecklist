<script lang="ts">
  import { t, tr } from '#lib/i18n/index.svelte.ts';
  import { resolve } from '$app/paths';
  import ProgressBar from '#lib/components/ui/ProgressBar.svelte';
  import { isCraftComplete } from '#lib/domain/landing-crafts.ts';
  import {
    helminthCompletion,
    masteryTabCompletion,
    modsCompletion,
    primeTabCompletion,
    sumCompletion
  } from '#lib/domain/summary.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import type { HelminthFrame, LandingCraft, MasteryTab, ModGroup, PrimeTab } from '#lib/types/items.ts';
  import { completion, type Completion } from '#lib/utils/progress.ts';

  interface Props {
    primes: PrimeTab[];
    mastery: MasteryTab[];
    helminth: HelminthFrame[];
    mods: ModGroup[];
    crafts: LandingCraft[];
  }

  let { primes, mastery, helminth, mods, crafts }: Props = $props();

  const landing = $derived(completion(crafts.filter(isCraftComplete).length, crafts.length));

  /** One card per checklist tab; the card opens the list filtered to what is still missing. */
  const cards = $derived([
    { label: t('overview.primeSets'), path: resolve('/primes/all'), ...sumCompletion(primes.map(primeTabCompletion)) },
    { label: t('overview.mastered'), path: resolve('/mastery/all'), ...sumCompletion(mastery.map(masteryTabCompletion)) },
    { label: t('overview.subsumed'), path: resolve('/helminth'), ...helminthCompletion(helminth) },
    { label: t('overview.mods'), path: resolve('/mods'), ...modsCompletion(mods) },
    { label: t('overview.landing'), path: resolve('/landing-craft'), ...landing }
  ]);

  /**
   * "Closest to done": the started but unfinished group with the highest share done (fewest left on a tie) –
   * mod groups, prime and mastery categories, Helminth and Landing Craft.
   */
  const closest = $derived.by(() => {
    const candidates: (Completion & { label: string; href: string })[] = [
      ...mods.map((g) => {
        const ids = g.mods.map((m) => m.id);
        return { label: tr(g.label), href: `${resolve('/mods')}?filter=missing#${g.id}`, ...completion(progress.countOf('mod', ids), ids.length) };
      }),
      ...primes.map((tab) => ({
        label: t('primes.completeSets', { label: tab.label }),
        href: `${resolve('/primes/[category]', { category: tab.id })}?filter=missing`,
        ...primeTabCompletion(tab)
      })),
      ...mastery.map((tab) => ({
        label: `Mastery – ${tab.label}`,
        href: `${resolve('/mastery/[category]', { category: tab.id })}?filter=missing`,
        ...masteryTabCompletion(tab)
      })),
      { label: 'Helminth', href: `${resolve('/helminth')}?filter=missing`, ...helminthCompletion(helminth) },
      { label: 'Landing Craft', href: `${resolve('/landing-craft')}?filter=missing`, ...landing }
    ];
    return (
      candidates
        .filter((c) => c.done > 0 && c.done < c.total)
        .sort((a, b) => b.done / b.total - a.done / a.total || a.total - a.done - (b.total - b.done))[0] ?? null
    );
  });
</script>

{#if closest}
  <a
    href={closest.href}
    class="mb-3 flex items-center gap-3 rounded-xl border border-gold-500/40 bg-gold-500/10 px-4 py-2.5 text-sm transition hover:border-gold-500/70"
  >
    <span class="text-gold-400" aria-hidden="true">◎</span>
    <span class="min-w-0 flex-1 text-slate-200">
      <span class="text-gold-300">{t('overview.closest')}</span>
      {closest.label}
      <span class="font-mono text-slate-400 tabular-nums">{closest.done}/{closest.total}</span>
      <span class="text-slate-400">· {t('overview.remaining', { count: closest.total - closest.done })}</span>
    </span>
    <span class="shrink-0 text-gold-300">→</span>
  </a>
{/if}

<!-- 5 cards: 2 per row with the last one full width, all 5 in one row on wide screens. -->
<div class="grid grid-cols-2 gap-3 lg:grid-cols-5">
  {#each cards as card, i (card.label)}
    {@const finished = card.total > 0 && card.done === card.total}
    <a
      href={finished ? card.path : `${card.path}?filter=missing`}
      class="group flex flex-col rounded-xl border p-3.5 transition {i === cards.length - 1 ? 'col-span-2 lg:col-span-1' : ''} {finished
        ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500/70'
        : 'border-void-700 bg-void-900/80 hover:border-gold-500/60'}"
    >
      <span class="flex items-baseline justify-between gap-2">
        <span class="text-sm font-medium text-slate-300">{card.label}</span>
        <span class="shrink-0 text-xs whitespace-nowrap text-slate-500 tabular-nums">{card.percent} %</span>
      </span>
      <span class="my-1 font-mono text-2xl text-slate-100 tabular-nums">
        {card.done}<span class="text-base text-slate-500">/{card.total}</span>
      </span>
      <ProgressBar percent={card.percent} size="sm" />
      <span class="mt-2 flex items-baseline justify-between gap-2 text-xs">
        {#if finished}
          <span class="text-emerald-300">✓ {t('overview.complete')}</span>
        {:else}
          <span class="text-slate-500">{t('overview.remaining', { count: card.total - card.done })}</span>
          <span class="text-gold-400 group-hover:text-gold-300">{t('overview.showMissing')} →</span>
        {/if}
      </span>
    </a>
  {/each}
</div>
