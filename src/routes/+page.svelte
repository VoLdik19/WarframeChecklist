<script lang="ts">
  import ProgressOverview from '#lib/components/layout/ProgressOverview.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import CycleGrid from '#lib/components/worldstate/CycleGrid.svelte';
  import EventsCard from '#lib/components/worldstate/EventsCard.svelte';
  import FissureList from '#lib/components/worldstate/FissureList.svelte';
  import MarketSalesCard from '#lib/components/worldstate/MarketSalesCard.svelte';
  import MissionListCard from '#lib/components/worldstate/MissionListCard.svelte';
  import NightwaveCard from '#lib/components/worldstate/NightwaveCard.svelte';
  import TraderCard from '#lib/components/worldstate/TraderCard.svelte';
  import { worldState } from '#lib/stores/worldstate.svelte.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  $effect(() => worldState.start());
  const ws = $derived(worldState.data);
</script>

<PageHeader title="Přehled" description="Živý stav Origin systému – cykly open world map, Baro Ki'Teer, sortie, fisury a slevy.">
  {#if worldState.updatedAt}
    <p class="text-xs text-slate-500">Aktualizováno {new Date(worldState.updatedAt).toLocaleTimeString('cs-CZ')}</p>
  {/if}
</PageHeader>

<section class="mb-8">
  <ProgressOverview {...data} />
</section>

{#if worldState.error && !ws}
  <StatusMessage kind="error" message="Nepodařilo se načíst worldstate: {worldState.error}" />
{:else if !ws}
  <StatusMessage kind="loading" message="Načítám worldstate…" />
{:else}
  <div class="space-y-6">
    <CycleGrid worldState={ws} />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {#if ws.voidTrader}<TraderCard title="Baro Ki'Teer" trader={ws.voidTrader} />{/if}
      {#if ws.vaultTrader}<TraderCard title="Prime Resurgence (Varzia)" trader={ws.vaultTrader} previewCount={5} />{/if}
      <EventsCard events={ws.events ?? []} steelPath={ws.steelPath} />

      {#if ws.sortie?.variants?.length}
        <MissionListCard
          title="Sortie"
          subtitle={[ws.sortie.boss, ws.sortie.faction].filter(Boolean).join(' · ')}
          expiry={ws.sortie.expiry}
          missions={ws.sortie.variants.map((v) => ({ title: v.missionType, node: v.node, detail: v.modifier }))}
        />
      {/if}
      {#if ws.archonHunt?.missions?.length}
        <MissionListCard
          title="Archon Hunt"
          subtitle={ws.archonHunt.boss}
          expiry={ws.archonHunt.expiry}
          missions={ws.archonHunt.missions.map((m) => ({ title: m.type, node: m.node }))}
        />
      {/if}
      <MarketSalesCard dailyDeals={ws.dailyDeals ?? []} flashSales={ws.flashSales ?? []} />
    </div>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <FissureList fissures={ws.fissures ?? []} />
      {#if ws.nightwave}<NightwaveCard nightwave={ws.nightwave} />{/if}
    </div>
  </div>
{/if}
