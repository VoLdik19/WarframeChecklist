<script lang="ts">
  import { formatNumber, t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Card from '#lib/components/ui/Card.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import { clock } from '#lib/stores/clock.svelte.ts';
  import type { VoidTrader } from '#lib/types/worldstate.ts';
  import { prettyItemName } from '#lib/utils/text.ts';
  import { formatDateTime, isActive } from '#lib/utils/time.ts';

  interface Props {
    title: string;
    trader: VoidTrader;
    /** Max inventory rows shown before collapsing. */
    previewCount?: number;
  }

  let { title, trader, previewCount = 8 }: Props = $props();
  let expanded = $state(false);

  const active = $derived(isActive(trader.activation, trader.expiry, clock.now));
  const inventory = $derived(expanded ? trader.inventory : trader.inventory.slice(0, previewCount));
</script>

<Card {title} subtitle={trader.location}>
  {#snippet actions()}
    <Badge tone={active ? 'success' : 'neutral'}>{active ? t('trader.here') : t('trader.onTheWay')}</Badge>
  {/snippet}

  <p class="text-sm text-slate-400">
    {active ? t('trader.leavesIn') : t('trader.arrivesIn')}
    <span class="text-lg text-slate-100"><Countdown to={active ? trader.expiry : trader.activation} /></span>
  </p>
  <p class="text-xs text-slate-500">{formatDateTime(active ? trader.expiry : trader.activation)}</p>

  {#if active && trader.inventory.length > 0}
    <ul class="mt-3 divide-y divide-void-700 text-sm">
      {#each inventory as entry, i (i)}
        <li class="flex justify-between gap-2 py-1.5">
          <span class="text-slate-200">{prettyItemName(entry.item)}</span>
          <span class="shrink-0 font-mono text-xs text-slate-400">
            {#if entry.ducats}<span class="text-gold-300">{entry.ducats} d</span>{/if}
            {#if entry.credits}{formatNumber(entry.credits)} cr{/if}
          </span>
        </li>
      {/each}
    </ul>
    {#if trader.inventory.length > previewCount}
      <button type="button" class="mt-2 text-xs text-gold-400 hover:underline" onclick={() => (expanded = !expanded)}>
        {expanded ? t('trader.showLess') : t('trader.showAll', { count: trader.inventory.length })}
      </button>
    {/if}
  {/if}
</Card>
