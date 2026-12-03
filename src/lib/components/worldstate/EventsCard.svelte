<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import Card from '#lib/components/ui/Card.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import type { SteelPath, WorldEvent } from '#lib/types/worldstate.ts';

  interface Props {
    events: WorldEvent[];
    steelPath?: SteelPath;
  }

  let { events, steelPath }: Props = $props();
</script>

<Card title={t('events.title')}>
  <ul class="space-y-2 text-sm">
    {#each events as event (event.id ?? event.description)}
      <li class="flex items-center justify-between gap-2">
        <span class="text-slate-200">{event.description}{#if event.node}<span class="text-slate-500"> · {event.node}</span>{/if}</span>
        <span class="shrink-0 text-xs text-slate-400"><Countdown to={event.expiry} /></span>
      </li>
    {:else}
      <li class="text-slate-500">{t('events.none')}</li>
    {/each}
    {#if steelPath?.currentReward}
      <li class="flex items-center justify-between gap-2 border-t border-void-700 pt-2">
        <span class="text-slate-200">
          Teshin (Steel Path): <span class="text-gold-300">{steelPath.currentReward.name}</span>
          <span class="text-slate-500">· {steelPath.currentReward.cost} essence</span>
        </span>
        <span class="shrink-0 text-xs text-slate-400"><Countdown to={steelPath.expiry} /></span>
      </li>
    {/if}
  </ul>
</Card>
