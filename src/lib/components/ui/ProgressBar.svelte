<script lang="ts">
  interface Props {
    percent: number;
    label?: string;
    size?: 'sm' | 'md';
  }

  let { percent, label, size = 'md' }: Props = $props();
  const clamped = $derived(Math.min(100, Math.max(0, percent)));
</script>

<div class="w-full">
  {#if label}
    <div class="mb-1 flex justify-between text-xs text-slate-400">
      <span>{label}</span><span class="tabular-nums">{clamped}%</span>
    </div>
  {/if}
  <div
    class="overflow-hidden rounded-full bg-void-700 {size === 'sm' ? 'h-1.5' : 'h-2.5'}"
    role="progressbar"
    aria-valuenow={clamped}
    aria-valuemin={0}
    aria-valuemax={100}
  >
    <div
      class="h-full rounded-full transition-all duration-300 {clamped === 100 ? 'bg-emerald-400' : 'bg-gold-500'}"
      style="width: {clamped}%"
    ></div>
  </div>
</div>
