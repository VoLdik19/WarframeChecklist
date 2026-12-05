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
  class="inline-grid size-4 shrink-0 place-items-center rounded-full border border-slate-600 text-slate-500 transition hover:border-gold-400 hover:text-gold-300 {className}"
>
  <!-- Drawn "i" instead of a font glyph: an italic letter sits off-centre differently per font and pixel position. -->
  <svg viewBox="0 0 8 8" class="size-2" fill="currentColor" aria-hidden="true"><circle cx="4" cy="1.4" r="1.1" /><rect x="3.1" y="3.2" width="1.8" height="4.4" rx="0.5" /></svg>
</a>
