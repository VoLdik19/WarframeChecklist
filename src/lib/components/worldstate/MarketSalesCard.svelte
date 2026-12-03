<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Card from '#lib/components/ui/Card.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import { clock } from '#lib/stores/clock.svelte.ts';
  import type { DailyDeal, FlashSale } from '#lib/types/worldstate.ts';
  import { prettyItemName } from '#lib/utils/text.ts';
  import { isActive } from '#lib/utils/time.ts';

  interface Props {
    dailyDeals: DailyDeal[];
    flashSales: FlashSale[];
  }

  let { dailyDeals, flashSales }: Props = $props();

  /** Only real discounts – the API also lists permanent price overrides without a discount. */
  const sales = $derived(
    flashSales
      .filter((s) => (s.discount ?? 0) > 0 && isActive(s.activation, s.expiry, clock.now))
      .sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0))
  );
</script>

<Card title={t('market.title')} subtitle={t('market.subtitle')}>
  {#each dailyDeals as deal (deal.id)}
    <div class="mb-3 rounded-lg border border-gold-500/30 bg-gold-500/5 p-3">
      <div class="flex items-center justify-between gap-2">
        <span class="font-semibold text-slate-100">Darvo: {deal.item}</span>
        <Badge tone="gold">−{deal.discount}%</Badge>
      </div>
      <p class="mt-1 text-sm text-slate-400">
        <span class="text-slate-500 line-through">{deal.originalPrice}p</span>
        <span class="font-semibold text-gold-300">{deal.salePrice}p</span>
        · {t('market.sold', { sold: deal.sold, total: deal.total })} · {t('market.ends')} <Countdown to={deal.expiry} />
      </p>
    </div>
  {/each}

  {#if sales.length === 0}
    <p class="text-sm text-slate-500">{t('market.none')}</p>
  {:else}
    <ul class="divide-y divide-void-700 text-sm">
      {#each sales as sale (sale.id)}
        <li class="flex items-center justify-between gap-2 py-1.5">
          <span class="min-w-0 truncate text-slate-200" title={prettyItemName(sale.item)}>{prettyItemName(sale.item)}</span>
          <span class="flex shrink-0 items-center gap-2 text-xs text-slate-400">
            {#if sale.premiumOverride}<span class="text-gold-300">{sale.premiumOverride}p</span>{/if}
            <Badge tone="success">−{sale.discount}%</Badge>
            <Countdown to={sale.expiry} />
          </span>
        </li>
      {/each}
    </ul>
  {/if}
</Card>
