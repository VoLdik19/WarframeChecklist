<script lang="ts">
  import type { Snippet } from 'svelte';
  import { collapsed } from '#lib/stores/collapsed.svelte.ts';
  import Icon from './Icon.svelte';

  interface Props {
    /** Stable id – the open/closed state is remembered under it. */
    id: string;
    /** Content of the clickable header row. */
    header: Snippet;
    /** Extra content shown on the header's right, outside the toggle button (e.g. a progress bar). */
    aside?: Snippet;
    /** Keep the body visible regardless of the saved state (e.g. while searching). */
    forceOpen?: boolean;
    /** Chevron size: `lg` for page-level groups, `md` for nested sections. */
    size?: 'md' | 'lg';
    /** Header row classes. */
    class?: string;
    children: Snippet;
  }

  let { id, header, aside, forceOpen = false, size = 'md', class: className = '', children }: Props = $props();

  const CHEVRON = { md: 'size-6', lg: 'size-8' };

  const open = $derived(forceOpen || !collapsed.isCollapsed(id));
  const bodyId = $derived(`${id}-body`);
</script>

<div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between {className}">
  <button
    type="button"
    aria-expanded={open}
    aria-controls={bodyId}
    disabled={forceOpen}
    onclick={() => collapsed.toggle(id)}
    class="group flex min-w-0 items-center gap-2 text-left disabled:cursor-default"
  >
    <Icon
      name="chevron"
      class="{CHEVRON[size]} shrink-0 rounded-md text-slate-400 transition group-hover:bg-void-800 group-hover:text-gold-300 {open ? '' : '-rotate-90'}"
    />
    <span class="min-w-0">{@render header()}</span>
  </button>
  {@render aside?.()}
</div>

{#if open}
  <div id={bodyId}>{@render children()}</div>
{/if}
