<script lang="ts">
  import type { Snippet } from 'svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';

  interface Props {
    name: string;
    /** Item image; omit for a text-only tile. */
    image?: string | null;
    checked: boolean;
    onToggle: () => void;
    subtitle?: Snippet;
    /** Smaller paddings/text so more tiles fit (used for mods). */
    compact?: boolean;
  }

  let { name, image, checked, onToggle, subtitle, compact = false }: Props = $props();
</script>

<button
  type="button"
  role="checkbox"
  aria-checked={checked}
  onclick={onToggle}
  class="flex w-full items-center text-left transition {compact
    ? 'gap-2 rounded-lg border px-2.5 py-1.5'
    : 'gap-3 rounded-xl border p-2'} {checked
    ? 'border-emerald-500/50 bg-emerald-500/10'
    : 'border-void-700 bg-void-900/80 hover:border-gold-500/50'}"
>
  {#if image !== undefined}<ItemImage {image} alt={name} dimmed={!checked} />{/if}
  <span class="min-w-0 flex-1">
    <span class="block font-medium {compact ? 'text-[13px] leading-tight break-words' : 'truncate text-sm'} {checked ? 'text-emerald-200' : 'text-slate-200'}"
      >{name}</span
    >
    {@render subtitle?.()}
  </span>
  <span
    class="grid shrink-0 place-items-center rounded-full border {compact ? 'size-4 text-[9px]' : 'size-5 text-[10px]'} {checked
      ? 'border-emerald-400 bg-emerald-500 text-void-950'
      : 'border-void-700'}"
    aria-hidden="true">{checked ? '✓' : ''}</span
  >
</button>
