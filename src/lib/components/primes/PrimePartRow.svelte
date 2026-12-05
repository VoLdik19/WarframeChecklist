<script lang="ts">
  import CheckButton from '#lib/components/ui/CheckButton.svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';
  import Stepper from '#lib/components/ui/Stepper.svelte';
  import { isPartComplete, ownedParts, setPartCount } from '#lib/domain/primes.ts';
  import type { PrimePart } from '#lib/types/items.ts';

  interface Props {
    part: PrimePart;
    itemName: string;
  }

  let { part, itemName }: Props = $props();
  const owned = $derived(ownedParts(part));
  const complete = $derived(isPartComplete(part));
  const label = $derived(`${itemName} ${part.name}`);
  /** Some of several needed copies (1/2 Blades): amber, so it reads as started but not done. */
  const partial = $derived(!complete && owned > 0);
  /**
   * Clicking anywhere on the row toggles a single part. For 2× parts it only adds (up to the needed count) –
   * taking one away is left to the − button, so an extra click never wipes what you have.
   */
  function onRowClick() {
    if (part.required === 1) void setPartCount(part, complete ? 0 : 1);
    else if (owned < part.required) void setPartCount(part, owned + 1);
  }
</script>

<!-- Each owned part gets its own green row, so you can see at a glance which parts you have. -->
<li
  class="relative flex items-center gap-2 rounded-lg border px-1.5 py-1 transition {part.required > 1 && complete
    ? ''
    : 'hover:border-gold-500/40'} {complete
    ? 'border-emerald-500/40 bg-emerald-500/10'
    : partial
      ? 'border-amber-500/30 bg-amber-500/5'
      : 'border-transparent'}"
>
  <!--
    The whole row is clickable. This mouse/touch shortcut is hidden from keyboard and screen readers,
    because the checkbox / stepper on the right stays the accessible control.
  -->
  <button type="button" tabindex="-1" aria-hidden="true" onclick={onRowClick} class="absolute inset-0 rounded-[inherit] {part.required > 1 && complete ? 'cursor-default' : 'cursor-pointer'}"></button>
  <span class="pointer-events-none relative"><ItemImage image={part.image} alt={part.name} size="sm" dimmed={!complete} /></span>
  <span class="pointer-events-none relative flex-1 text-sm {complete ? 'font-medium text-emerald-200' : 'text-slate-300'}">
    {part.name}
    {#if part.required > 1}<span class="text-xs text-slate-500">×{part.required}</span>{/if}
  </span>
  {#if part.ducats !== null}<span class="pointer-events-none relative text-xs text-gold-300/70">{part.ducats}d</span>{/if}
  <span class="relative">
  {#if part.required > 1}
    <Stepper value={owned} max={part.required} {label} onChange={(v) => setPartCount(part, v)} />
  {:else}
    <CheckButton checked={complete} {label} onToggle={() => setPartCount(part, complete ? 0 : 1)} />
  {/if}
  </span>
</li>
