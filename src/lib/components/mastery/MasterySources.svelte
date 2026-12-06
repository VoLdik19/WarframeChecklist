<script lang="ts">
  import CheckButton from '#lib/components/ui/CheckButton.svelte';
  import Stepper from '#lib/components/ui/Stepper.svelte';
  import { MASTERY_SOURCE_GROUPS, type MasterySource } from '#lib/config/mastery-sources.ts';
  import { setSourceValue, sourceValue } from '#lib/domain/mastery.ts';
  import { formatNumber, t, type MessageKey } from '#lib/i18n/index.svelte.ts';

  const xpOf = (source: MasterySource) => sourceValue(source) * source.xp;
  const groupXp = (sources: MasterySource[]) => sources.reduce((n, s) => n + xpOf(s), 0);
  const groupMax = (sources: MasterySource[]) => sources.reduce((n, s) => n + s.max * s.xp, 0);
</script>

<!-- Mastery outside the Codex, so the estimate can match the rank in game. -->
<div class="grid gap-3 sm:grid-cols-2">
  {#each MASTERY_SOURCE_GROUPS as group (group.id)}
    <div class="rounded-lg border border-void-700 bg-void-900/60 p-3">
      <div class="mb-2 flex items-baseline justify-between gap-2">
        <h3 class="text-sm font-semibold text-gold-300">{t(`mastery.source.${group.id}` as MessageKey)}</h3>
        <span class="font-mono text-[11px] text-slate-500 tabular-nums">{formatNumber(groupXp(group.sources))} / {formatNumber(groupMax(group.sources))} XP</span>
      </div>
      <ul class="space-y-1">
        {#each group.sources as source (source.id)}
          {@const value = sourceValue(source)}
          {@const done = value >= source.max}
          <li class="flex items-center gap-2 rounded-lg border px-2 py-1 {done ? 'border-emerald-500/40 bg-emerald-500/10' : value > 0 ? 'border-amber-500/30 bg-amber-500/5' : 'border-transparent'}">
            <span class="flex-1 text-sm {done ? 'font-medium text-emerald-200' : 'text-slate-300'}">{source.name}</span>
            <span class="text-[11px] text-slate-500 tabular-nums">
              {source.max > 1 ? t('mastery.source.perStep', { xp: formatNumber(source.xp) }) : `${formatNumber(source.xp)} XP`}
            </span>
            {#if source.max > 1}
              <Stepper {value} max={source.max} label={source.name} onChange={(v) => setSourceValue(source, v)} />
            {:else}
              <CheckButton checked={done} label={source.name} onToggle={() => setSourceValue(source, done ? 0 : 1)} />
            {/if}
          </li>
        {/each}
      </ul>
    </div>
  {/each}
</div>
