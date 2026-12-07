<script lang="ts">
  import type { Snippet } from 'svelte';
  import InfoLink from '#lib/components/ui/InfoLink.svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';

  interface Props {
    name: string;
    /** Item image; omit for a text-only tile. */
    image?: string | null;
    checked: boolean;
    onToggle: () => void;
    subtitle?: Snippet;
    /** Short value shown right of the name (e.g. drop chance); it wraps under the name when the tile is narrow. */
    aside?: Snippet;
    /** Custom picture instead of an item image (e.g. an icon). */
    media?: Snippet;
    /** Smaller paddings/text so more tiles fit (used for mods). */
    compact?: boolean;
    /** Wiki page to link with a small "i" next to the name; omit for no link. */
    wikiName?: string;
    /** Text colour class for the name (e.g. mod rarity); by default it turns green when checked. */
    nameColor?: string;
  }

  let { name, image, checked, onToggle, subtitle, aside, media, compact = false, wikiName, nameColor }: Props = $props();
</script>

<!--
  The toggle button covers the whole tile (absolute inset-0) and the visible content sits above it with
  pointer-events off, so the tile behaves like one big checkbox while the wiki link stays a separate, valid link.
-->
<div
  class="relative flex w-full items-center text-left transition has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-gold-500 {compact
    ? 'h-full gap-2 rounded-lg border px-2.5 py-2'
    : 'gap-3 rounded-xl border p-2'} {checked
    ? 'border-emerald-500/50 bg-emerald-500/10'
    : 'border-void-700 bg-void-900/80 edit-hover:border-gold-500/50'}"
>
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={name}
    onclick={onToggle}
    class="absolute inset-0 rounded-[inherit] focus:outline-none"
  ></button>

  {#if media}
    <span class="pointer-events-none relative">{@render media()}</span>
  {:else if image !== undefined}
    <span class="pointer-events-none relative"><ItemImage {image} alt={name} dimmed={!checked} /></span>
  {/if}
  <span class="pointer-events-none relative min-w-0 flex-1">
    {#if aside}
      <span class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span class="mr-auto min-w-0 font-medium {compact ? 'text-[13px] leading-tight break-words' : 'text-sm'} {nameColor ??
            (checked ? 'text-emerald-200' : 'text-slate-200')}">{name}</span
        >
        <span class="ml-auto shrink-0">{@render aside()}</span>
      </span>
    {:else}
      <span
        class="block font-medium {compact ? 'text-[13px] leading-tight break-words' : 'truncate text-sm'} {nameColor ??
          (checked ? 'text-emerald-200' : 'text-slate-200')}">{name}</span
      >
    {/if}
    {@render subtitle?.()}
  </span>
  {#if wikiName}<InfoLink name={wikiName} class="relative" />{/if}
  <span
    class="pointer-events-none relative grid shrink-0 place-items-center rounded-full border {compact
      ? 'size-4 text-[9px]'
      : 'size-5 text-[10px]'} {checked ? 'border-emerald-400 bg-emerald-500 text-ink' : 'border-void-700'}"
    aria-hidden="true">{checked ? '✓' : ''}</span
  >
</div>
