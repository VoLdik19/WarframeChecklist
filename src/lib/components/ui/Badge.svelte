<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { BadgeTone } from '#lib/types/ui.ts';

  interface Props {
    tone?: BadgeTone;
    children: Snippet;
  }

  let { tone = 'neutral', children }: Props = $props();

  const tones: Record<BadgeTone, string> = {
    neutral: 'bg-void-700 text-slate-300',
    gold: 'bg-gold-500/15 text-gold-300 ring-1 ring-gold-500/40',
    success: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40',
    danger: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40',
    info: 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40',
    warm: 'bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/40',
    cold: 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/40',
    night: 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40'
  };
</script>

<span class="inline-flex items-center gap-1 rounded-full whitespace-nowrap px-2 py-0.5 text-xs font-medium {tones[tone]}">
  {@render children()}
</span>
