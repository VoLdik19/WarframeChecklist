<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    /** Grid column classes, e.g. 'sm:grid-cols-2 lg:grid-cols-4'. */
    columns?: string;
    class?: string;
    children: Snippet;
  }

  let { columns = '', class: className = '', children }: Props = $props();
</script>

<!-- One panel split into StatTile cells by 1px hairlines (the gap shows the border color behind the cells). -->
<section class="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-void-700 bg-void-700 {columns} {className}">
  {@render children()}
</section>
