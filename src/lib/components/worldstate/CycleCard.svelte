<script lang="ts">
  import { t, tr } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import type { CycleDefinition } from '#lib/config/cycles.ts';
  import type { CycleState } from '#lib/types/worldstate.ts';
  import type { BadgeTone } from '#lib/types/ui.ts';

  interface Props {
    definition: CycleDefinition;
    cycle: CycleState;
  }

  let { definition, cycle }: Props = $props();

  const toneMap: Record<string, BadgeTone> = { day: 'gold', night: 'night', warm: 'warm', cold: 'cold', neutral: 'neutral' };
  const current = $derived(definition.states[cycle.state] ?? { label: cycle.state, tone: 'neutral' as const });
  const stateKeys = $derived(Object.keys(definition.states));
  /** Two-state cycles alternate, so the next state is known. */
  const next = $derived(
    stateKeys.length === 2 ? definition.states[stateKeys.find((k) => k !== cycle.state) ?? ''] : undefined
  );
</script>

<article class="rounded-xl border border-void-700 bg-void-900/80 p-4">
  <div class="flex items-start justify-between gap-2">
    <div>
      <h3 class="font-semibold text-slate-100">{definition.label}</h3>
      <p class="text-xs text-slate-500">{tr(definition.location)}</p>
    </div>
    <Badge tone={toneMap[current.tone]}>{tr(current.label)}</Badge>
  </div>
  <p class="mt-3 text-sm text-slate-400">
    {next ? t('cycle.nextIn', { state: tr(next.label) }) : t('cycle.changeIn')}
    <span class="text-slate-100"><Countdown to={cycle.expiry} /></span>
  </p>
</article>
