<script lang="ts">
  import type { GrantedAbility } from '#lib/types/items.ts';

  interface Props {
    ability: GrantedAbility;
  }

  let { ability }: Props = $props();
</script>

<li>
  <p class="text-sm text-gold-300">
    {ability.name}
    {#if ability.source}<span class="text-xs text-slate-500">· {ability.source}</span>{/if}
  </p>
  {#if ability.description}<p class="line-clamp-2 text-xs text-slate-500">{ability.description}</p>{/if}
</li>
