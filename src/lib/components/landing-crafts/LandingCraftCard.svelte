<script lang="ts">
  import { t, tr } from '#lib/i18n/index.svelte.ts';
  import Badge from '#lib/components/ui/Badge.svelte';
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
  const hasParts = $derived(craft.parts.length > 0);
  /** Crafts without Foundry parts get a single "owned" toggle. */
  const toggles = $derived(
    hasParts
      ? craft.parts.map((p) => ({ key: p.id, name: p.name, image: p.image }))
      : [{ key: keys[0], name: t('landing.owned'), image: null }]
  );
</script>

<article class="flex h-full flex-col rounded-xl border p-3 transition {complete ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-void-700 bg-void-900/80'}">
  <header class="flex items-center gap-3">
    <ItemImage image={craft.image} alt={craft.name} dimmed={!complete} />
    <div class="min-w-0 flex-1">
      <div class="flex min-w-0 items-center gap-1.5">
        <h3 class="truncate font-semibold text-slate-100">{craft.name}</h3>
        <InfoLink name={craft.name} />
        {#if hasParts}<Badge tone={complete ? 'success' : 'neutral'}>{done}/{keys.length}</Badge>{/if}
      </div>
      {#if craft.ability}
        <p class="truncate text-xs text-gold-300">
          <span class="text-slate-500">{t('landing.airSupport')}:</span> {craft.ability.name}
        </p>
      {/if}
    </div>
    {#if hasParts}
      <button type="button" onclick={() => toggleWholeCraft(craft)} class="self-start rounded-md px-2 py-1 text-xs text-gold-400 edit-hover:bg-void-800">
        {complete ? t('primes.clear') : t('primes.all')}
      </button>
    {/if}
  </header>

  {#if craft.ability}<p class="mt-2 text-xs text-slate-400">{tr(craft.ability.description)}</p>{/if}

  <!-- Parts as a compact 2×2 grid of toggles, pushed to the bottom so cards in a row line up. -->
  <ul class="mt-auto grid gap-1.5 pt-3 {hasParts ? 'grid-cols-2' : 'grid-cols-1'}">
    {#each toggles as toggle (toggle.key)}
      {@const checked = hasCraftKey(toggle.key)}
      <li>
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label="{craft.name} {toggle.name}"
          onclick={() => toggleCraftKey(toggle.key)}
          class="flex w-full items-center gap-2 rounded-lg border px-2 py-1 text-left text-sm transition {checked
            ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
            : 'border-void-700 bg-void-800/60 text-slate-300 edit-hover:border-gold-500/50'}"
        >
          {#if toggle.image}<ItemImage image={toggle.image} alt="" size="sm" dimmed={!checked} />{/if}
          <span class="min-w-0 flex-1 truncate">{toggle.name}</span>
          <span
            class="grid size-4 shrink-0 place-items-center rounded-full border text-[9px] {checked ? 'border-emerald-400 bg-emerald-500 text-ink' : 'border-void-700'}"
            aria-hidden="true">{checked ? '✓' : ''}</span
          >
        </button>
      </li>
    {/each}
  </ul>
</article>
