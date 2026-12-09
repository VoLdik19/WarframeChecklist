<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import ProgressBar from './ProgressBar.svelte';

  interface Props {
    label: string;
    done: number;
    total: number;
    percent: number;
    href?: string;
    /** Extra line under the bar (e.g. prime parts); defaults to how many are left. */
    note?: string;
    class?: string;
  }

  let { label, done, total, percent, href, note, class: className = '' }: Props = $props();
  const finished = $derived(total > 0 && done === total);
</script>

<!-- A cell of a joined stat panel (see StatPanel): no own border, the panel draws the hairlines. -->
<svelte:element
  this={href ? 'a' : 'div'}
  {href}
  class="group flex flex-col bg-void-900 p-4 transition-colors {href ? 'hover:bg-void-800' : ''} {className}"
>
  <span class="flex items-baseline justify-between gap-2">
    <span class="text-sm text-slate-400">{label}</span>
    <span class="shrink-0 font-mono text-xs whitespace-nowrap text-slate-500 tabular-nums">{percent} %</span>
  </span>
  <span class="mt-2 mb-3 font-mono text-3xl text-slate-50 tabular-nums">
    {done}<span class="text-base text-slate-500">/{total}</span>
  </span>
  <ProgressBar {percent} size="sm" />
  <span class="mt-3 flex items-baseline justify-between gap-2 text-xs">
    {#if finished && !note}
      <span class="text-emerald-300">✓ {t('overview.complete')}</span>
    {:else}
      <span class="text-slate-500">{note ?? t('overview.remaining', { count: total - done })}</span>
    {/if}
    {#if href}<span class="text-slate-500 transition-colors group-hover:text-slate-200">→</span>{/if}
  </span>
</svelte:element>
