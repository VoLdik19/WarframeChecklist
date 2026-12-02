<script lang="ts">
  import ProgressBar from './ProgressBar.svelte';

  interface Props {
    label: string;
    done: number;
    total: number;
    percent: number;
    href?: string;
  }

  let { label, done, total, percent, href }: Props = $props();
</script>

<svelte:element
  this={href ? 'a' : 'div'}
  {href}
  class="block rounded-xl border border-void-700 bg-void-900/80 p-4 transition {href ? 'hover:border-gold-500/60' : ''}"
>
  <p class="text-sm font-medium text-slate-300">{label}</p>
  <p class="my-1 font-mono text-2xl text-slate-100 tabular-nums">
    {done}<span class="text-base text-slate-500">/{total}</span>
  </p>
  <ProgressBar {percent} size="sm" />
</svelte:element>
