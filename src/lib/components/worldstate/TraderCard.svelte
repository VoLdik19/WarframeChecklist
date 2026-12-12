<script lang="ts">
  import { formatNumber, t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import Card from '#lib/components/ui/Card.svelte';
  import Countdown from '#lib/components/ui/Countdown.svelte';
  import InfoLink from '#lib/components/ui/InfoLink.svelte';
  import { stockMatcher, type StockMatch, type StoreIndex, type TraderCatalog } from '#lib/domain/traders.ts';
  import { itemData } from '#lib/services/items/ItemDataRepository.ts';
  import { clock } from '#lib/stores/clock.svelte.ts';
  import { focusHref } from '#lib/stores/focus.svelte.ts';
  import { resolve } from '$app/paths';
  import type { VoidTrader } from '#lib/types/worldstate.ts';
  import { prettyItemName } from '#lib/utils/text.ts';
  import { formatDateTime, isActive } from '#lib/utils/time.ts';

  interface Props {
    title: string;
    trader: VoidTrader;
    /** Max inventory rows shown before collapsing. */
    previewCount?: number;
    /** Your tracked items – lets the card mark stock you are still missing. */
    catalog?: TraderCatalog;
    /**
     * Prime Resurgence: only the unvaulted prime items and their relics (no packs or cosmetics),
     * without prices – Varzia sells for Aya, which the API reports in the ducat/credit fields.
     */
    vault?: boolean;
  }

  let { title, trader, previewCount = 8, catalog, vault = false }: Props = $props();
  let expanded = $state(false);
  let index = $state<StoreIndex | null>(null);

  const active = $derived(isActive(trader.activation, trader.expiry, clock.now));

  // The item index is only fetched while the trader is actually selling something.
  $effect(() => {
    if (!catalog || !active || trader.inventory.length === 0 || index) return;
    itemData
      .storeIndex(fetch)
      .then((loaded) => (index = loaded))
      .catch(() => {});
  });

  const match = $derived(index && catalog ? stockMatcher(index, catalog) : null);
  const rows = $derived(trader.inventory.map((entry) => ({ entry, match: match?.(entry) ?? null })));

  /** Baro's list: only what the checklist tracks – mods, weapons and relics (no cosmetics or decorations). */
  const BARO_KINDS = new Set(['mod', 'weapon', 'relic']);
  // Baro: things you are missing first. Varzia: prime items and relics only (columns below).
  const tracked = $derived(rows.filter((r) => r.match && BARO_KINDS.has(r.match.kind)));
  const stock = $derived(vault ? [] : [...tracked.filter((r) => r.match?.missing), ...tracked.filter((r) => !r.match?.missing)]);
  const missingCount = $derived(
    (vault ? rows.filter((r) => r.match?.kind === 'prime' || r.match?.kind === 'relic') : tracked).filter((r) => r.match?.missing).length
  );
  const shown = $derived(expanded ? stock : stock.slice(0, previewCount));
  const vaultPrimes = $derived(rows.filter((r) => r.match?.kind === 'prime').map((r) => r.match!));
  const vaultRelics = $derived(rows.filter((r) => r.match?.kind === 'relic').map((r) => r.match!));

  const missingHint = (m: StockMatch) => (m.kind === 'relic' ? t('trader.relicMissingHint') : t('trader.missingHint'));
  /** Link to the list where the item is ticked: mods → Mods, weapons → Mastery, prime items → Prime parts. */
  function targetHref(m: StockMatch): string | null {
    if (!m.target) return null;
    const { id, scope } = m.target;
    if (m.kind === 'mod') return focusHref(resolve('/mods'), id, scope);
    if (m.kind === 'prime') return focusHref(resolve('/primes/[category]', { category: scope }), id);
    return focusHref(resolve('/mastery/[category]', { category: scope }), id);
  }
  const doneHint = (m: StockMatch) => t(m.kind === 'relic' ? 'trader.relicDoneHint' : 'trader.ownedHint');
</script>

{#snippet itemName(m: StockMatch | null, fallback: string)}
  {@const href = m ? targetHref(m) : null}
  {@const color = m?.missing ? 'text-gold-200' : 'text-slate-500 line-through decoration-slate-500'}
  <!-- The name opens the list where the item is ticked, scrolled to it and highlighted. -->
  {#if href}
    <a {href} title={t('trader.openInList')} class="truncate underline-offset-2 hover:underline {color}">{m?.name ?? fallback}</a>
  {:else}
    <span class="truncate {color}">{m?.name ?? fallback}</span>
  {/if}
{/snippet}

{#snippet dot(m: StockMatch | null)}
  <!-- Always takes its place, so names line up whether or not they are marked. -->
  {#if m?.missing}
    <span class="size-1.5 shrink-0 rounded-full bg-gold-400" title={missingHint(m)} aria-label={missingHint(m)}></span>
  {:else}
    <span class="size-1.5 shrink-0" aria-hidden="true"></span>
  {/if}
{/snippet}

<Card {title} subtitle={trader.location}>
  {#snippet actions()}
    {#if active && missingCount > 0}
      <Badge tone="gold"><span title={t('trader.missingTitle')}>{t('trader.missing', { count: missingCount })}</span></Badge>
    {/if}
    <!-- No "Here now": the "Leaves in" countdown already says so. -->
    {#if !active}
      <Badge tone="neutral">{t('trader.onTheWay')}</Badge>
    {/if}
  {/snippet}

  {#if !vault && catalog}
    <p class="-mt-3 mb-3 text-xs text-slate-500">{t('trader.baroScope')}</p>
  {/if}
  <p class="text-sm text-slate-400">
    {active ? t('trader.leavesIn') : t('trader.arrivesIn')}
    <span class="text-lg text-slate-100"><Countdown to={active ? trader.expiry : trader.activation} /></span>
  </p>
  <p class="text-xs text-slate-500">{formatDateTime(active ? trader.expiry : trader.activation)}</p>

  {#if active && trader.inventory.length > 0}
    {#if vault}
      <!-- Prime items and the relics that drop them side by side. -->
      <div class="mt-3 grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-x-4 text-sm">
        {#each [{ label: 'Prime', list: vaultPrimes }, { label: t('trader.relics'), list: vaultRelics }] as column (column.label)}
          {#if column.list.length}
            <div>
              <p class="mb-1 text-xs text-slate-500">{column.label}</p>
              <ul class="space-y-1">
                {#each column.list as m (m.name)}
                  <!-- Missing: gold dot. Already yours (or nothing left to get from a Relic): struck through. -->
                  <li class="flex min-w-0 items-center gap-2" title={m.missing ? undefined : doneHint(m)}>
                    {@render dot(m)}
                    {@render itemName(m, m.name)}
                    <InfoLink name={m.name} />
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        {/each}
      </div>
      {#if !index && catalog}
        <p class="mt-3 text-xs text-slate-500">{t('dash.loading')}</p>
      {/if}
    {:else}
      <!-- Missing: gold dot. Already mastered / owned (or nothing left to get from a Relic): struck through. -->
      <ul class="mt-3 divide-y divide-void-700 text-sm">
        {#each shown as { entry, match: m }, i (i)}
          <li class="flex items-center justify-between gap-2 py-1.5" title={m && !m.missing ? doneHint(m) : undefined}>
            <span class="flex min-w-0 items-center gap-2">
              {@render dot(m)}
              {@render itemName(m, prettyItemName(entry.item))}
              {#if m}<InfoLink name={m.name} />{/if}
            </span>
            <span class="shrink-0 font-mono text-xs text-slate-400">
              {#if entry.ducats}<span class="text-gold-300">{entry.ducats} d</span>{/if}
              {#if entry.credits}{formatNumber(entry.credits)} cr{/if}
            </span>
          </li>
        {/each}
      </ul>
      {#if stock.length > previewCount}
        <button type="button" class="mt-2 text-xs text-gold-400 hover:underline" onclick={() => (expanded = !expanded)}>
          {expanded ? t('trader.showLess') : t('trader.showAll', { count: stock.length })}
        </button>
      {/if}
    {/if}
  {/if}
</Card>
