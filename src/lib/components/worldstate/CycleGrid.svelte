<script lang="ts">
  import { CYCLES } from '#lib/config/cycles.ts';
  import type { CycleState, WorldState } from '#lib/types/worldstate.ts';
  import CycleCard from './CycleCard.svelte';

  interface Props {
    worldState: WorldState;
  }

  let { worldState }: Props = $props();
  const cycles = $derived(
    CYCLES.map((definition) => ({ definition, cycle: worldState[definition.key] as CycleState | undefined })).filter(
      (c): c is { definition: (typeof CYCLES)[number]; cycle: CycleState } => Boolean(c.cycle?.state)
    )
  );
</script>

<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
  {#each cycles as { definition, cycle } (definition.key)}
    <CycleCard {definition} {cycle} />
  {/each}
</div>
