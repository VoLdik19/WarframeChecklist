<script lang="ts">
  import CheckButton from '#lib/components/ui/CheckButton.svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';
  import Stepper from '#lib/components/ui/Stepper.svelte';
  import RelicChips from './RelicChips.svelte';
  import { t } from '#lib/i18n/index.svelte.ts';
  import { EXTRA_MAX, extraCount, isPartComplete, ownedParts, setExtraCount, setPartCount } from '#lib/domain/primes.ts';
  import type { PrimePart } from '#lib/types/items.ts';

  interface Props {
    part: PrimePart;
    itemName: string;
    /** The item is crafted: the row counts extra drops of the part (for ducats) instead of the recipe. */
    crafted?: boolean;
    /** Show the relics the part drops from under its name. */
    showRelics?: boolean;
  }

  let { part, itemName, crafted = false, showRelics = false }: Props = $props();
  const extra = $derived(extraCount(part));
  /** Whole weapons in a recipe (Bronco Prime) have no ducat value, so there is nothing to track once crafted. */
  const tradeable = $derived(part.ducats !== null);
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
    if (crafted) {
      if (tradeable) void setExtraCount(part, extra + 1);
    } else if (part.required === 1) void setPartCount(part, complete ? 0 : 1);
    else if (owned < part.required) void setPartCount(part, owned + 1);
  }
</script>

<!-- Each owned part gets its own green row, so you can see at a glance which parts you have. -->
<li
  class="relative flex items-center gap-2 rounded-lg border px-1.5 py-1 transition {crafted
    ? extra > 0
      ? 'border-gold-500/40 bg-gold-500/10 edit-hover:border-gold-500/70'
      : `border-transparent ${tradeable ? 'edit-hover:border-gold-500/40' : ''}`
    : `${part.required > 1 && complete ? '' : 'edit-hover:border-gold-500/40'} ${
        complete ? 'border-emerald-500/40 bg-emerald-500/10' : partial ? 'border-amber-500/30 bg-amber-500/5' : 'border-transparent'
      }`}"
>
  <!--
    The whole row is clickable. This mouse/touch shortcut is hidden from keyboard and screen readers,
    because the checkbox / stepper on the right stays the accessible control.
  -->
  <button type="button" tabindex="-1" aria-hidden="true" onclick={onRowClick} class="absolute inset-0 rounded-[inherit] {(crafted ? tradeable : !(part.required > 1 && complete)) ? 'cursor-pointer' : 'cursor-default'}"></button>
  <span class="pointer-events-none relative"><ItemImage image={part.image} alt={part.name} size="sm" dimmed={crafted ? extra === 0 : !complete} /></span>
  <span
    class="pointer-events-none relative flex-1 text-sm {crafted
      ? extra > 0
        ? 'font-medium text-gold-200'
        : 'text-slate-400'
      : complete
        ? 'font-medium text-emerald-200'
        : 'text-slate-300'}"
  >
    {part.name}
    {#if part.required > 1}<span class="text-xs text-slate-500">×{part.required}</span>{/if}
    {#if showRelics && part.relics.length > 0}
      <span class="pointer-events-auto mt-0.5 block"><RelicChips relics={part.relics} /></span>
    {/if}
  </span>
  {#if part.ducats !== null}<span class="pointer-events-none relative text-xs text-gold-300/70">{part.ducats}d</span>{/if}
  <span class="relative">
  {#if crafted}
    {#if tradeable}<Stepper value={extra} max={EXTRA_MAX} open label={t('primes.extraLabel', { name: label })} onChange={(v) => setExtraCount(part, v)} />{/if}
  {:else if part.required > 1}
    <Stepper value={owned} max={part.required} {label} onChange={(v) => setPartCount(part, v)} />
  {:else}
    <CheckButton checked={complete} {label} onToggle={() => setPartCount(part, complete ? 0 : 1)} />
  {/if}
  </span>
</li>
