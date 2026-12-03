<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { wikiUrl } from '#lib/utils/wiki.ts';

  interface Props {
    /** Wiki page name, e.g. "Rhino Prime" or "Blind Rage". */
    name: string;
    class?: string;
  }

  let { name, class: className = '' }: Props = $props();
</script>

<!-- Small "i" badge that opens the item's wiki page in a new tab without toggling the surrounding tile. -->
<a
  href={wikiUrl(name)}
  target="_blank"
  rel="noopener noreferrer"
  title={t('common.openWiki', { name })}
  aria-label={t('common.openWiki', { name })}
  onclick={(e) => e.stopPropagation()}
  class="inline-grid size-4 shrink-0 place-items-center rounded-full border border-slate-600 font-serif text-[10px] leading-none font-bold text-slate-500 italic transition hover:border-gold-400 hover:text-gold-300 {className}"
  >i</a
>
