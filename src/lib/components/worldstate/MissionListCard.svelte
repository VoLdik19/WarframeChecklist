<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import Card from '#lib/components/ui/Card.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import type { MissionRow } from '#lib/types/ui.ts';

  interface Props {
    title: string;
    subtitle?: string;
    expiry: string;
    missions: MissionRow[];
  }

  let { title, subtitle, expiry, missions }: Props = $props();
</script>

<Card {title} {subtitle}>
  {#snippet actions()}
    <span class="text-xs text-slate-400">{t('mission.reset')} <Countdown to={expiry} /></span>
  {/snippet}
  <ol class="space-y-2">
    {#each missions as mission, i (i)}
      <li class="flex gap-3 text-sm">
        <span class="grid size-6 shrink-0 place-items-center rounded-full bg-void-700 text-xs text-gold-300">{i + 1}</span>
        <div>
          <p class="text-slate-100">{mission.title} <span class="text-slate-500">· {mission.node}</span></p>
          {#if mission.detail}<p class="text-xs text-slate-400">{mission.detail}</p>{/if}
        </div>
      </li>
    {/each}
  </ol>
</Card>
