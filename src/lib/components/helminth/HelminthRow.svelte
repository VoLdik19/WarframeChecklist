<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import { grantedAbilities, isCurated, isSubsumed, setSubsumed } from '#lib/domain/helminth.ts';
  import type { HelminthFrame } from '#lib/types/items.ts';

  interface Props {
    frame: HelminthFrame;
  }

  let { frame }: Props = $props();
  const subsumed = $derived(isSubsumed(frame));
  const granted = $derived(grantedAbilities(frame));
</script>

<!-- Compact tile: warframe image + name, the ability it gives, checkbox. -->
<TrackableTile
  name={frame.name}
  image={frame.image}
  checked={subsumed}
  onToggle={() => setSubsumed(frame, !subsumed)}
  wikiName={granted.length === 1 ? granted[0].name : undefined}
>
  {#snippet subtitle()}
    {#if isCurated(frame)}
      <span class="block truncate text-xs text-gold-300/90">{granted.map((a) => a.name).join(' · ')}</span>
    {:else}
      <!-- Not curated yet: let the user pick which ability the frame gives (above the tile-wide toggle). -->
      <select
        class="pointer-events-auto relative mt-0.5 block w-full rounded border border-void-700 bg-void-800 px-1 py-0.5 text-xs text-slate-100"
        aria-label={t('helminth.pickAbility')}
        value={granted[0]?.name ?? ''}
        disabled={!subsumed}
        onchange={(e) => setSubsumed(frame, true, e.currentTarget.value)}
      >
        <option value="" disabled>{t('helminth.pickAbility')}</option>
        {#each frame.abilities as option (option.name)}
          <option value={option.name}>{option.name}</option>
        {/each}
      </select>
    {/if}
  {/snippet}
</TrackableTile>
