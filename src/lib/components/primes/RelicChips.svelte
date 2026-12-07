<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import type { PartRelic } from '#lib/types/items.ts';
  import { wikiUrl } from '#lib/utils/wiki.ts';

  interface Props {
    relics: PartRelic[];
  }

  let { relics }: Props = $props();

  /** Part rarity inside the relic, coloured like relic rewards in game (bronze / silver / gold). */
  const RARITY: Record<string, string> = {
    Common: 'text-amber-600 border-amber-700/40',
    Uncommon: 'text-slate-300 border-slate-500/40',
    Rare: 'text-gold-300 border-gold-500/40'
  };
</script>

<!-- Small links to the relic's wiki page; vaulted relics are dimmed. -->
<span class="flex flex-wrap gap-1">
  {#each relics as relic (relic.name)}
    <a
      href={wikiUrl(relic.name)}
      target="_blank"
      rel="noopener noreferrer"
      title={`${relic.name} · ${relic.rarity ?? ''}${relic.vaulted ? ` · ${t('common.vaulted')}` : ''}`}
      class="rounded border px-1 text-[10px] leading-4 transition hover:bg-void-800 {RARITY[relic.rarity ?? ''] ??
        'border-void-700 text-slate-400'} {relic.vaulted ? 'opacity-45' : ''}">{relic.name}</a
    >
  {/each}
</span>
