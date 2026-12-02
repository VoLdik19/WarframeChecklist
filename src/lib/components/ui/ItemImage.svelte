<script lang="ts">
  import { itemImageUrl } from '#lib/utils/images.ts';

  interface Props {
    image: string | null;
    alt: string;
    size?: 'sm' | 'md' | 'lg';
    dimmed?: boolean;
  }

  let { image, alt, size = 'md', dimmed = false }: Props = $props();
  let failed = $state(false);
  const src = $derived(itemImageUrl(image));
  const sizes = { sm: 'size-8', md: 'size-12', lg: 'size-20' };
</script>

<div class="{sizes[size]} grid shrink-0 place-items-center overflow-hidden rounded-lg bg-void-800">
  {#if src && !failed}
    <img
      {src}
      {alt}
      loading="lazy"
      decoding="async"
      onerror={() => (failed = true)}
      class="size-full object-contain transition {dimmed ? 'opacity-60 grayscale' : ''}"
    />
  {:else}
    <span class="text-xs font-bold text-slate-500" aria-hidden="true">{alt.slice(0, 2).toUpperCase()}</span>
  {/if}
</div>
