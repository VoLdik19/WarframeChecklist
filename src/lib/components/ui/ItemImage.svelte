<script lang="ts">
  import { itemImageUrl, responsiveImage } from '#lib/utils/images.ts';

  type Size = 'sm' | 'md' | 'lg';

  interface Props {
    image: string | null;
    alt: string;
    size?: Size;
    dimmed?: boolean;
  }

  let { image, alt, size = 'md', dimmed = false }: Props = $props();

  /** Rendered box in CSS pixels – also the size requested from the resize proxy. */
  const PIXELS: Record<Size, number> = { sm: 32, md: 48, lg: 80 };
  const BOX: Record<Size, string> = { sm: 'size-8', md: 'size-12', lg: 'size-20' };

  /** Resized image first; if the proxy fails fall back to the original, then to initials. */
  let stage = $state<'resized' | 'original' | 'none'>('resized');
  const px = $derived(PIXELS[size]);
  const resized = $derived(responsiveImage(image, px));
  const original = $derived(itemImageUrl(image));
</script>

<div class="{BOX[size]} grid shrink-0 place-items-center overflow-hidden rounded-lg bg-void-800">
  {#if stage === 'resized' && resized}
    <img
      src={resized.src}
      srcset={resized.srcset}
      width={px}
      height={px}
      {alt}
      loading="lazy"
      decoding="async"
      onerror={() => (stage = 'original')}
      class="size-full object-contain transition {dimmed ? 'opacity-60 grayscale' : ''}"
    />
  {:else if stage === 'original' && original}
    <img
      src={original}
      width={px}
      height={px}
      {alt}
      loading="lazy"
      decoding="async"
      onerror={() => (stage = 'none')}
      class="size-full object-contain transition {dimmed ? 'opacity-60 grayscale' : ''}"
    />
  {:else}
    <span class="text-xs font-bold text-slate-500" aria-hidden="true">{alt.slice(0, 2).toUpperCase()}</span>
  {/if}
</div>
