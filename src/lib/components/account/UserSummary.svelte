<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import type { User } from '@supabase/supabase-js';
  import Badge from '#lib/components/ui/Badge.svelte';
  import { displayName, signInProvider } from '#lib/domain/user.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import UserAvatar from './UserAvatar.svelte';

  interface Props {
    user: User;
  }

  let { user }: Props = $props();
  const provider = $derived(signInProvider(user));
</script>

<div class="flex items-center gap-3">
  <UserAvatar {user} size="md" />
  <div class="min-w-0">
    <p class="truncate font-semibold text-slate-100">{displayName(user)}</p>
    {#if user.email}<p class="truncate text-xs text-slate-500">{user.email}</p>{/if}
    <div class="mt-1"><Badge tone={provider === 'discord' ? 'info' : 'neutral'}>{provider === 'discord' ? 'Discord' : t('account.providerEmail')}</Badge></div>
  </div>
</div>
<button
  type="button"
  onclick={() => auth.signOut()}
  class="mt-4 rounded-lg border border-void-700 px-4 py-2 text-sm text-slate-300 hover:border-rose-400 hover:text-rose-300"
>
  {t('account.signOut')}
</button>
