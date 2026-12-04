<script lang="ts">
  import { t, tr } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
  import CheckButton from '#lib/components/ui/CheckButton.svelte';
  import InfoLink from '#lib/components/ui/InfoLink.svelte';
  import ItemImage from '#lib/components/ui/ItemImage.svelte';
  import { craftKeys, hasCraftKey, isCraftComplete, toggleCraftKey, toggleWholeCraft } from '#lib/domain/landing-crafts.ts';
  import type { LandingCraft } from '#lib/types/items.ts';

  interface Props {
    craft: LandingCraft;
  }

  let { craft }: Props = $props();
  const complete = $derived(isCraftComplete(craft));
  const keys = $derived(craftKeys(craft));
  const done = $derived(keys.filter(hasCraftKey).length);
  /** Crafts without Foundry parts get a single "owned" row. */
  const rows = $derived(
    craft.parts.length > 0
      ? craft.parts.map((p) => ({ key: p.id, name: p.name, image: p.image }))
      : [{ key: keys[0], name: t('landing.owned'), image: null }]
  );
</script>

<article class="h-full rounded-xl border p-3 transition {complete ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-void-700 bg-void-900/80'}">
  <header class="flex items-center gap-3">
    <ItemImage image={craft.image} alt={craft.name} dimmed={!complete} />
    <div class="min-w-0 flex-1">
      <div class="flex min-w-0 items-center gap-1.5">
        <h3 class="truncate font-semibold text-slate-100">{craft.name}</h3>
        <InfoLink name={craft.name} />
      </div>
      <Badge tone={complete ? 'success' : 'neutral'}>{done}/{keys.length}</Badge>
    </div>
    {#if craft.parts.length > 0}
      <button type="button" onclick={() => toggleWholeCraft(craft)} class="rounded-md px-2 py-1 text-xs text-gold-400 hover:bg-void-800">
        {complete ? t('primes.clear') : t('primes.all')}
      </button>
    {/if}
  </header>

  {#if craft.ability}
    <div class="mt-3 rounded-lg bg-void-800/60 px-3 py-2">
      <p class="text-xs font-semibold text-gold-300">
        <span class="font-normal text-slate-500">{t('landing.airSupport')}:</span> {craft.ability.name}
      </p>
      <p class="mt-0.5 text-xs text-slate-400">{tr(craft.ability.description)}</p>
    </div>
  {/if}

  <ul class="mt-2 divide-y divide-void-700/60">
    {#each rows as row (row.key)}
      {@const checked = hasCraftKey(row.key)}
      <li class="flex items-center gap-2 py-1.5">
        {#if row.image}<ItemImage image={row.image} alt={row.name} size="sm" dimmed={!checked} />{/if}
        <span class="flex-1 text-sm {checked ? 'text-emerald-200' : 'text-slate-300'}">{row.name}</span>
        <CheckButton {checked} label="{craft.name} {row.name}" onToggle={() => toggleCraftKey(row.key)} />
      </li>
    {/each}
  </ul>
</article>
