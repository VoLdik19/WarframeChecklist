<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import CheckButton from '#lib/components/ui/CheckButton.svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';
  import { grantedAbilities, isCurated, isSubsumed, setSubsumed } from '#lib/domain/helminth.ts';
  import type { HelminthFrame } from '#lib/types/items.ts';
  import GrantedAbilityItem from './GrantedAbilityItem.svelte';

  interface Props {
    frame: HelminthFrame;
  }

  let { frame }: Props = $props();
  const subsumed = $derived(isSubsumed(frame));
  const granted = $derived(grantedAbilities(frame));
</script>

<div
  class="flex h-full items-start gap-3 rounded-xl border p-3 transition {subsumed
    ? 'border-emerald-500/50 bg-emerald-500/5'
    : 'border-void-700 bg-void-900/80'}"
>
  <ItemImage image={frame.image} alt={frame.name} dimmed={!subsumed} />
  <div class="min-w-0 flex-1">
    <div class="flex flex-wrap items-center gap-2">
      <h3 class="font-semibold text-slate-100">{frame.name}</h3>
      {#if granted.length > 1}<Badge tone="gold">{t('helminth.abilityCount', { count: granted.length })}</Badge>{/if}
      {#if subsumed}<Badge tone="success">{t('common.subsumed')}</Badge>{/if}
    </div>

    {#if isCurated(frame)}
      <ul class="mt-1 space-y-1.5">
        {#each granted as ability (ability.name)}
          <GrantedAbilityItem {ability} />
        {/each}
      </ul>
    {:else}
      <label class="mt-1 block text-xs text-slate-400">
        {t('helminth.pickAbility')}
        <select
          class="mt-1 block w-full rounded-md border border-void-700 bg-void-800 px-2 py-1 text-sm text-slate-100"
          value={granted[0]?.name ?? ''}
          disabled={!subsumed}
          onchange={(e) => setSubsumed(frame, true, e.currentTarget.value)}
        >
          <option value="" disabled>—</option>
          {#each frame.abilities as option (option.name)}
            <option value={option.name}>{option.name}</option>
          {/each}
        </select>
      </label>
      {#if granted[0]?.description}<p class="mt-1 line-clamp-2 text-xs text-slate-500">{granted[0].description}</p>{/if}
    {/if}
  </div>
  <CheckButton checked={subsumed} label="{frame.name} subsumed" onToggle={() => setSubsumed(frame, !subsumed)} />
</div>
