<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  interface Props {
    value: number;
    max: number;
    label: string;
    onChange: (value: number) => void;
    /** Show "+3" instead of "3/99" – for open-ended counters like extra drops. */
    open?: boolean;
    /** Keep + enabled at max (the parent turns a step past max into something else, e.g. an extra copy). */
    overflow?: boolean;
  }

  let { value, max, label, onChange, open = false, overflow = false }: Props = $props();
  const btn = 'grid size-6 place-items-center rounded-md bg-void-800 text-slate-300 edit-hover:bg-void-700 disabled:opacity-30';
</script>

<div class="inline-flex items-center gap-1" role="group" aria-label={label}>
  <button type="button" class={btn} disabled={value <= 0} onclick={() => onChange(value - 1)} aria-label={t('common.remove')}>−</button>
  <span class="w-10 text-center font-mono text-xs tabular-nums {open ? (value > 0 ? 'text-gold-300' : 'text-slate-500') : value >= max ? 'text-emerald-300' : 'text-slate-300'}">
    {open ? `+${value}` : `${value}/${max}`}
  </span>
  <button type="button" class={btn} disabled={value >= max && !overflow} onclick={() => onChange(value + 1)} aria-label={t('common.add')}>+</button>
</div>
