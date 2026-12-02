<script lang="ts">
  import ProgressBar from '#lib/components/ui/ProgressBar.svelte';
  import { completion } from '#lib/utils/progress.ts';

  interface Props {
    label: string;
    done: number;
    total: number;
  }

  let { label, done, total }: Props = $props();
  const stats = $derived(completion(done, total));
</script>

<div class="mb-4 rounded-xl border border-void-700 bg-void-900/80 p-4">
  <div class="mb-2 flex items-baseline justify-between">
    <span class="text-sm text-slate-300">{label}</span>
    <span class="font-mono text-sm text-slate-100 tabular-nums">{stats.done} / {stats.total}</span>
  </div>
  <ProgressBar percent={stats.percent} />
</div>
