<script lang="ts">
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
    { label: 'Kompletní prime sety', href: resolve('/primes'), ...sumCompletion(primes.map(primeTabCompletion)) },
    { label: 'Masterováno', href: resolve('/mastery'), ...sumCompletion(mastery.map(masteryTabCompletion)) },
    { label: 'Subsumnuto (Helminth)', href: resolve('/helminth'), ...helminthCompletion(helminth) },
    { label: 'Speciální mody', href: resolve('/mods'), ...modsCompletion(mods) }
  ]);
</script>

<div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
  {#each tiles as tile (tile.label)}
    <StatTile {...tile} />
  {/each}
</div>
