<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import { accountRedirectUrl } from '#lib/utils/auth.ts';

  let email = $state('');
  let status = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');
  let error = $state('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    status = 'sending';
    try {
      await auth.sendMagicLink(email, accountRedirectUrl());
      status = 'sent';
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      status = 'error';
    }
  }
</script>

<form onsubmit={submit} class="space-y-3">
  <label class="block text-sm text-slate-300">
    {t('account.email')}
    <input
      type="email"
      required
      bind:value={email}
      autocomplete="email"
      class="mt-1 block w-full rounded-lg border border-void-700 bg-void-800 px-3 py-2 text-slate-100 focus:border-gold-500 focus:outline-none"
    />
  </label>
  <button
    type="submit"
    disabled={status === 'sending'}
    class="rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold text-ink hover:bg-gold-400 disabled:opacity-50"
  >
    {status === 'sending' ? t('account.sending') : t('account.sendLink')}
  </button>
  {#if status === 'sent'}
    <p class="text-sm text-emerald-300" role="status">{t('account.linkSent')}</p>
  {:else if status === 'error'}
    <p class="text-sm text-rose-300" role="alert">{error}</p>
  {/if}
</form>
