<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  interface Props {
    value: number;
    max: number;
    label: string;
    onChange: (value: number) => void;
  }

  let { value, max, label, onChange }: Props = $props();
  const btn = 'grid size-6 place-items-center rounded-md bg-void-800 text-slate-300 hover:bg-void-700 disabled:opacity-30';
</script>

<div class="inline-flex items-center gap-1" role="group" aria-label={label}>
  <button type="button" class={btn} disabled={value <= 0} onclick={() => onChange(value - 1)} aria-label={t('common.remove')}>−</button>
  <span class="w-10 text-center font-mono text-xs tabular-nums {value >= max ? 'text-emerald-300' : 'text-slate-300'}">
    {value}/{max}
  </span>
  <button type="button" class={btn} disabled={value >= max} onclick={() => onChange(value + 1)} aria-label={t('common.add')}>+</button>
</div>
