<script lang="ts">
  import { resolve } from '$app/paths';
  import { auth } from '#lib/stores/auth.svelte.ts';

  let email = $state('');
  let status = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');
  let error = $state('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    status = 'sending';
    try {
      await auth.sendMagicLink(email, new URL(resolve('/account'), window.location.origin).href);
      status = 'sent';
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      status = 'error';
    }
  }
</script>

<form onsubmit={submit} class="space-y-3">
  <label class="block text-sm text-slate-300">
    E-mail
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
    class="rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold text-void-950 hover:bg-gold-400 disabled:opacity-50"
  >
    {status === 'sending' ? 'Odesílám…' : 'Poslat přihlašovací odkaz'}
  </button>
  {#if status === 'sent'}
    <p class="text-sm text-emerald-300" role="status">Odkaz byl odeslán – zkontroluj e-mail.</p>
  {:else if status === 'error'}
    <p class="text-sm text-rose-300" role="alert">{error}</p>
  {/if}
</form>
