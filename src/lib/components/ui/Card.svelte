<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title?: string;
    subtitle?: string;
    class?: string;
    actions?: Snippet;
    children: Snippet;
  }

  let { title, subtitle, class: className = '', actions, children }: Props = $props();
</script>

<section class="rounded-xl border border-void-700 bg-void-900/80 p-4 shadow-lg shadow-black/20 {className}">
  {#if title || actions}
    <header class="mb-3 flex items-start justify-between gap-3">
      <div>
        {#if title}<h2 class="text-sm font-semibold uppercase tracking-wider text-gold-400">{title}</h2>{/if}
        {#if subtitle}<p class="text-xs text-slate-400">{subtitle}</p>{/if}
      </div>
      {@render actions?.()}
    </header>
  {/if}
  {@render children()}
</section>
