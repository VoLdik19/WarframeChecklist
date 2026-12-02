<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    description?: string;
    children?: Snippet;
  }

  let { title, description, children }: Props = $props();
</script>

<header class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
  <div>
    <h1 class="text-2xl font-bold text-slate-50">{title}</h1>
    {#if description}<p class="mt-1 max-w-2xl text-sm text-slate-400">{description}</p>{/if}
  </div>
  {@render children?.()}
</header>
