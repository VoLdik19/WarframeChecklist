<script lang="ts">
  import { formatNumber, t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Card from '#lib/components/ui/Card.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import type { Nightwave } from '#lib/types/worldstate.ts';

  interface Props {
    nightwave: Nightwave;
  }

  let { nightwave }: Props = $props();
  const challenges = $derived(
    [...nightwave.activeChallenges].sort((a, b) => Number(b.isDaily) - Number(a.isDaily) || a.reputation - b.reputation)
  );
</script>

<Card title="Nightwave" subtitle={t('nightwave.season', { season: nightwave.season })}>
  {#snippet actions()}
    <span class="text-xs text-slate-400">{t('nightwave.ends')} <Countdown to={nightwave.expiry} /></span>
  {/snippet}
  <ul class="max-h-80 space-y-2 overflow-y-auto pr-1 text-sm">
    {#each challenges as challenge (challenge.id)}
      <li class="rounded-lg bg-void-800/60 p-2">
        <div class="flex items-center justify-between gap-2">
          <span class="font-medium text-slate-100">{challenge.title}</span>
          <Badge tone={challenge.isElite ? 'danger' : challenge.isDaily ? 'info' : 'neutral'}>
            {challenge.isElite ? 'Elite' : challenge.isDaily ? t('nightwave.daily') : t('nightwave.weekly')} · {formatNumber(challenge.reputation)}
          </Badge>
        </div>
        <p class="text-xs text-slate-400">{challenge.desc}</p>
      </li>
    {/each}
  </ul>
</Card>
