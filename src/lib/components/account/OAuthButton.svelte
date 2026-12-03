<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import type { OAuthProviderConfig } from '#lib/config/auth.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import { accountRedirectUrl } from '#lib/utils/auth.ts';

  interface Props {
    provider: OAuthProviderConfig;
  }

  let { provider }: Props = $props();
  let pending = $state(false);
  let error = $state('');

  async function signIn() {
    pending = true;
    error = '';
    try {
      // On success the browser navigates away to the provider, so `pending` stays true.
      await auth.signInWithOAuth(provider.id, accountRedirectUrl());
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      pending = false;
    }
  }
</script>

<button
  type="button"
  onclick={signIn}
  disabled={pending}
  class="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 {provider.className}"
>
  <svg viewBox="0 0 24 24" fill="currentColor" class="size-5" aria-hidden="true"><path d={provider.logo} /></svg>
  {pending ? t('account.redirecting') : t(provider.label)}
</button>
{#if error}<p class="mt-2 text-sm text-rose-300" role="alert">{error}</p>{/if}
