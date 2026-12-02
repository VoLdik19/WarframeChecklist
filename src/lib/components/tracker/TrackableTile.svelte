<script lang="ts">
  import type { Snippet } from 'svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';

  interface Props {
    name: string;
    image: string | null;
    checked: boolean;
    onToggle: () => void;
    subtitle?: Snippet;
  }

  let { name, image, checked, onToggle, subtitle }: Props = $props();
</script>

<button
  type="button"
  role="checkbox"
  aria-checked={checked}
  onclick={onToggle}
  class="flex w-full items-center gap-3 rounded-xl border p-2 text-left transition {checked
    ? 'border-emerald-500/50 bg-emerald-500/10'
    : 'border-void-700 bg-void-900/80 hover:border-gold-500/50'}"
>
  <ItemImage {image} alt={name} dimmed={!checked} />
  <span class="min-w-0 flex-1">
    <span class="block truncate text-sm font-medium {checked ? 'text-emerald-200' : 'text-slate-200'}">{name}</span>
    {@render subtitle?.()}
  </span>
  <span
    class="grid size-5 shrink-0 place-items-center rounded-full border text-[10px] {checked
      ? 'border-emerald-400 bg-emerald-500 text-void-950'
      : 'border-void-700'}"
    aria-hidden="true">{checked ? '✓' : ''}</span
  >
</button>
