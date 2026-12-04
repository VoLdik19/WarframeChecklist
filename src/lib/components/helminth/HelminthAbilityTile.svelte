<script lang="ts">
  import TrackableTile from '#lib/components/tracker/TrackableTile.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { hasOwnAbility, toggleOwnAbility } from '#lib/domain/helminth.ts';

  interface Props {
    /** One of Helminth's own abilities. */
    ability: string;
  }

  let { ability }: Props = $props();
  const checked = $derived(hasOwnAbility(ability));
</script>

<TrackableTile name="Helminth" {checked} onToggle={() => toggleOwnAbility(ability)} wikiName={ability}>
  {#snippet media()}
    <!-- The Helminth nav emblem, enlarged, stands in for an item image. -->
    <span class="grid size-12 place-items-center rounded-lg bg-void-800 {checked ? 'text-gold-300' : 'text-gold-500/60'}">
      <Icon name="helminth" class="size-8" />
    </span>
  {/snippet}
  {#snippet subtitle()}
    <span class="block truncate text-xs text-gold-300/90">{ability}</span>
  {/snippet}
</TrackableTile>
