<script lang="ts">
  import { i18n, t } from '#lib/i18n/index.svelte.ts';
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

<PageHeader title={t('dash.title')} description={t('dash.description')}>
  {#if worldState.updatedAt}
    <p class="text-xs text-slate-500">{t('dash.updated', { time: new Date(worldState.updatedAt).toLocaleTimeString(i18n.intl) })}</p>
  {/if}
</PageHeader>

<section class="mb-8">
  <ProgressOverview {...data} />
</section>

{#if worldState.error && !ws}
  <StatusMessage kind="error" message={t('dash.error', { error: worldState.error })} />
{:else if !ws}
  <StatusMessage kind="loading" message={t('dash.loading')} />
{:else}
  {#if worldState.error}
    <div class="mb-4"><StatusMessage kind="warning" message={t('dash.stale', { error: worldState.error })} /></div>
  {/if}
  <div class="space-y-6">
    <CycleGrid worldState={ws} />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {#if ws.voidTrader}<TraderCard title="Baro Ki'Teer" trader={ws.voidTrader} catalog={data} />{/if}
      {#if ws.vaultTrader}<TraderCard title="Prime Resurgence (Varzia)" trader={ws.vaultTrader} catalog={data} vault />{/if}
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
