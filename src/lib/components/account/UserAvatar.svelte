<script lang="ts">
  import type { User } from '@supabase/supabase-js';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { avatarUrl, displayName } from '#lib/domain/user.ts';

  interface Props {
    user: User | null;
    size?: 'sm' | 'md';
  }

  let { user, size = 'sm' }: Props = $props();
  let failed = $state(false);
  const src = $derived(user ? avatarUrl(user) : null);
  const box = $derived(size === 'sm' ? 'size-7' : 'size-12');
</script>

<span class="{box} grid shrink-0 place-items-center overflow-hidden rounded-full bg-void-800">
  {#if src && !failed}
    <img {src} alt={user ? displayName(user) : ''} class="size-full object-cover" referrerpolicy="no-referrer" onerror={() => (failed = true)} />
  {:else}
    <Icon name="user" class={size === 'sm' ? 'size-4' : 'size-6'} />
  {/if}
</span>
