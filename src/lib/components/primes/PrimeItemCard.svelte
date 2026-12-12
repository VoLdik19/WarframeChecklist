<script lang="ts">
  import InfoLink from '#lib/components/ui/InfoLink.svelte';
  import { formatNumber, t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';
  import { isCrafted, isPrimeComplete, partTotals, surplus, toggleCrafted } from '#lib/domain/primes.ts';
  import type { PrimeItem } from '#lib/types/items.ts';
  import PrimePartRow from './PrimePartRow.svelte';

  interface Props {
    item: PrimeItem;
  }

  let { item }: Props = $props();
  const crafted = $derived(isCrafted(item));
  const complete = $derived(isPrimeComplete(item));
  const totals = $derived(partTotals([item]));
  const extra = $derived(surplus([item]));
  /** Relics stay hidden until asked for, so the cards stay compact. */
  let showRelics = $state(false);
  const hasRelics = $derived(item.parts.some((p) => p.relics.length > 0));
</script>

<!--
  Collecting: green when all parts are owned. Crafted: the parts become a ducat tracker – green like a finished item.
  Either way gold once you have extra parts to sell.
-->
<article
  class="h-full rounded-xl border p-3 transition {extra.parts > 0
    ? 'border-gold-500/70 bg-gold-500/5 ring-1 ring-gold-500/20'
    : complete
      ? 'border-emerald-500/50 bg-emerald-500/5'
      : 'border-void-700 bg-void-900/80'}"
>
  <header class="flex items-center gap-3">
    <ItemImage image={item.image} alt={item.name} dimmed={!complete} />
    <div class="min-w-0 flex-1">
      <div class="flex min-w-0 items-center gap-1.5">
        <h3 class="truncate font-semibold text-slate-100">{item.name}</h3>
        <InfoLink name={item.name} />
      </div>
      <div class="flex flex-wrap gap-1">
        {#if crafted}
          <Badge tone={extra.parts > 0 ? 'gold' : 'success'}>{t('primes.extraParts', { count: extra.parts })} · {formatNumber(extra.ducats)} d</Badge>
        {:else}
          <Badge tone={complete ? 'success' : 'neutral'}>{totals.done}/{totals.total}</Badge>
          {#if extra.parts > 0}<Badge tone="gold">{t('primes.extraParts', { count: extra.parts })} · {formatNumber(extra.ducats)} d</Badge>{/if}
        {/if}
        {#if item.vaulted}<Badge tone="night">{t('common.vaulted')}</Badge>{/if}
      </div>
    </div>
    <button
      type="button"
      onclick={() => toggleCrafted(item)}
      aria-pressed={crafted}
      title={crafted ? t('primes.uncraftHint') : t('primes.craftHint')}
      class="shrink-0 rounded-md border px-2 py-1 text-xs font-medium transition {crafted
        ? 'border-gold-500 bg-gold-500 text-ink edit-hover:bg-gold-400'
        : 'border-gold-500/40 text-gold-400 edit-hover:bg-gold-500/10'}"
    >
      {crafted ? '✓ ' : ''}Crafted
    </button>
  </header>
  {#if crafted}<p class="mt-2 text-[11px] text-slate-500">{t('primes.craftedHint')}</p>{/if}
  <ul class="mt-2 space-y-1">
    {#each item.parts as part (part.id)}
      <PrimePartRow {part} itemName={item.name} {crafted} showRelics={showRelics && !crafted} />
    {/each}
  </ul>
  {#if hasRelics && !crafted}
    <button
      type="button"
      onclick={() => (showRelics = !showRelics)}
      aria-expanded={showRelics}
      class="mt-1.5 text-[11px] text-slate-500 hover:text-gold-300"
    >
      {showRelics ? t('primes.hideRelics') : t('primes.showRelics')}
    </button>
  {/if}
</article>
