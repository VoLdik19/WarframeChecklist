<script lang="ts">
  import InfoLink from '#lib/components/ui/InfoLink.svelte';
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
</script>

<li class="flex items-center gap-2 py-1.5">
  <ItemImage image={part.image} alt={part.name} size="sm" dimmed={!complete} />
  <span class="flex-1 text-sm {complete ? 'text-emerald-200' : 'text-slate-300'}">
    {part.name}
    {#if part.required > 1}<span class="text-xs text-slate-500">×{part.required}</span>{/if}
  </span>
  <!-- Parts have no wiki page of their own; relic drops for each part are on the item page. -->
  <InfoLink name={itemName} />
  <span class="text-xs text-gold-300/70" title="Ducats">{part.ducats}d</span>
  {#if part.required > 1}
    <Stepper value={owned} max={part.required} {label} onChange={(v) => setPartCount(part, v)} />
  {:else}
    <CheckButton checked={complete} {label} onToggle={() => setPartCount(part, complete ? 0 : 1)} />
  {/if}
</li>
