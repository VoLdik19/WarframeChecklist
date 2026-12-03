<script lang="ts">
  import InfoLink from '#lib/components/ui/InfoLink.svelte';
  import { t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';
  import { isPrimeComplete, partTotals, toggleWholeItem } from '#lib/domain/primes.ts';
  import type { PrimeItem } from '#lib/types/items.ts';
  import PrimePartRow from './PrimePartRow.svelte';

  interface Props {
    item: PrimeItem;
  }

  let { item }: Props = $props();
  const complete = $derived(isPrimeComplete(item));
  const totals = $derived(partTotals([item]));
</script>

<article class="h-full rounded-xl border p-3 transition {complete ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-void-700 bg-void-900/80'}">
  <header class="flex items-center gap-3">
    <ItemImage image={item.image} alt={item.name} dimmed={!complete} />
    <div class="min-w-0 flex-1">
      <div class="flex min-w-0 items-center gap-1.5">
        <h3 class="truncate font-semibold text-slate-100">{item.name}</h3>
        <InfoLink name={item.name} />
      </div>
      <div class="flex gap-1">
        <Badge tone={complete ? 'success' : 'neutral'}>{totals.done}/{totals.total}</Badge>
        {#if item.vaulted}<Badge tone="night">{t('common.vaulted')}</Badge>{/if}
      </div>
    </div>
    <button
      type="button"
      onclick={() => toggleWholeItem(item)}
      class="rounded-md px-2 py-1 text-xs text-gold-400 hover:bg-void-800"
    >
      {complete ? t('primes.clear') : t('primes.all')}
    </button>
  </header>
  <ul class="mt-2 divide-y divide-void-700/60">
    {#each item.parts as part (part.id)}
      <PrimePartRow {part} itemName={item.name} />
    {/each}
  </ul>
</article>
