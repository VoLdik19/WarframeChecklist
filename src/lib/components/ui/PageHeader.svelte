<script lang="ts">
  import type { Snippet } from 'svelte';
  import { resolve } from '$app/paths';

  interface Props {
    title: string;
    description?: string;
    /** Makes the title a link (e.g. back to a section overview). */
    href?: string;
    children?: Snippet;
  }

  let { title, description, href, children }: Props = $props();
</script>

<header class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
  <div>
    <h1 class="text-2xl font-bold text-slate-50">
      {#if href}
        <a href={resolve(href as '/')} class="rounded transition hover:text-gold-300 focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:outline-none">{title}</a>
      {:else}
        {title}
      {/if}
    </h1>
    {#if description}<p class="mt-1 max-w-2xl text-sm text-slate-400">{description}</p>{/if}
  </div>
  {@render children?.()}
</header>
