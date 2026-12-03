<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { resolve } from '$app/paths';
  import StatTile from '#lib/components/ui/StatTile.svelte';
  import {
    helminthCompletion,
    masteryTabCompletion,
    modsCompletion,
    primeTabCompletion,
    sumCompletion
  } from '#lib/domain/summary.ts';
  import type { HelminthFrame, MasteryTab, ModGroup, PrimeTab } from '#lib/types/items.ts';

  interface Props {
    primes: PrimeTab[];
    mastery: MasteryTab[];
    helminth: HelminthFrame[];
    mods: ModGroup[];
  }

  let { primes, mastery, helminth, mods }: Props = $props();

  const tiles = $derived([
    { label: t('overview.primeSets'), href: resolve('/primes'), ...sumCompletion(primes.map(primeTabCompletion)) },
    { label: t('overview.mastered'), href: resolve('/mastery'), ...sumCompletion(mastery.map(masteryTabCompletion)) },
    { label: t('overview.subsumed'), href: resolve('/helminth'), ...helminthCompletion(helminth) },
    { label: t('overview.mods'), href: resolve('/mods'), ...modsCompletion(mods) }
  ]);
</script>

<div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
  {#each tiles as tile (tile.label)}
    <StatTile {...tile} />
  {/each}
</div>
