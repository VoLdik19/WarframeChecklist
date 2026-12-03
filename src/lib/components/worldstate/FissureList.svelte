<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Card from '#lib/components/ui/Card.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { clock } from '#lib/stores/clock.svelte.ts';
  import type { Fissure } from '#lib/types/worldstate.ts';

  interface Props {
    fissures: Fissure[];
  }

  type Mode = 'normal' | 'hard' | 'storm';
  const modes: { value: Mode; label: string }[] = [
    { value: 'normal', label: 'Normal' },
    { value: 'hard', label: 'Steel Path' },
    { value: 'storm', label: 'Void Storm' }
  ];

  let { fissures }: Props = $props();
  let mode = $state<Mode>('normal');

  const matchesMode = (f: Fissure) => (mode === 'storm' ? f.isStorm : !f.isStorm && f.isHard === (mode === 'hard'));
  const visible = $derived(
    fissures
      .filter((f) => matchesMode(f) && new Date(f.expiry).getTime() > clock.now)
      .sort((a, b) => a.tierNum - b.tierNum || a.expiry.localeCompare(b.expiry))
  );
</script>

<Card title="Void Fissures">
  {#snippet actions()}
    <SegmentedControl options={modes} bind:value={mode} label={t('fissures.typeLabel')} />
  {/snippet}
  {#if visible.length === 0}
    <p class="text-sm text-slate-500">{t('fissures.none')}</p>
  {:else}
    <ul class="divide-y divide-void-700 text-sm">
      {#each visible as fissure (fissure.id)}
        <li class="flex items-center justify-between gap-2 py-1.5">
          <div class="flex min-w-0 items-center gap-2">
            <Badge tone="gold">{fissure.tier}</Badge>
            <span class="truncate text-slate-200">{fissure.missionType}</span>
            <span class="hidden truncate text-xs text-slate-500 sm:inline">{fissure.node} · {fissure.enemy}</span>
          </div>
          <span class="shrink-0 text-xs text-slate-400"><Countdown to={fissure.expiry} /></span>
        </li>
      {/each}
    </ul>
  {/if}
</Card>
