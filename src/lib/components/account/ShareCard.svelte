<script lang="ts">
  import { resolve } from '$app/paths';
  import Card from '#lib/components/ui/Card.svelte';
  import { t } from '#lib/i18n/index.svelte.ts';
  import { createShareLink, currentShareId, revokeShareLink } from '#lib/services/progress/shareLinks.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';

  let shareId = $state<string | null>(null);
  let loaded = $state(false);
  let busy = $state(false);
  let copied = $state(false);
  let error = $state<string | null>(null);

  const url = $derived(shareId ? `${location.origin}${resolve('/share')}/?id=${shareId}` : '');

  $effect(() => {
    if (!auth.user) return;
    loaded = false;
    currentShareId()
      .then((id) => (shareId = id))
      .catch(fail)
      .finally(() => (loaded = true));
  });

  function fail(e: unknown) {
    const message = e && typeof e === 'object' && 'message' in e ? String(e.message) : String(e);
    // The table comes from supabase/migrations/0004_share_links.sql.
    error = /share_links|get_shared_progress/.test(message) ? t('share.notSetUp') : message;
  }

  async function run(action: () => Promise<void>) {
    busy = true;
    error = null;
    try {
      await action();
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
  }

  const create = () => run(async () => void (shareId = await createShareLink()));
  const revoke = () => run(async () => void (await revokeShareLink(), (shareId = null)));

  async function copy() {
    await navigator.clipboard.writeText(url);
    copied = true;
    setTimeout(() => (copied = false), 2000);
  }
</script>

{#if auth.enabled}
  <Card title={t('share.title')}>
    <p class="text-xs text-slate-400">{t('share.description')}</p>
    {#if !auth.user}
      <p class="mt-3 text-sm text-slate-400">{t('share.signIn')}</p>
    {:else if !loaded}
      <p class="mt-3 text-sm text-slate-400">{t('common.loading')}</p>
    {:else if shareId}
      <div class="mt-3 flex gap-2">
        <input readonly value={url} aria-label={t('share.title')} onfocus={(e) => e.currentTarget.select()} class="min-w-0 flex-1 rounded-lg border border-void-700 bg-void-900 px-3 py-2 font-mono text-xs text-slate-300" />
        <button type="button" onclick={copy} class="shrink-0 rounded-lg border border-gold-500/50 bg-gold-500/10 px-3 py-2 text-sm text-gold-300 hover:bg-gold-500/20">
          {copied ? t('share.copied') : t('share.copy')}
        </button>
      </div>
      <button type="button" disabled={busy} onclick={revoke} class="mt-2 text-xs text-rose-300 hover:underline disabled:opacity-50">{t('share.revoke')}</button>
      <p class="mt-1 text-[11px] text-slate-500">{t('share.revokeHint')}</p>
    {:else}
      <button type="button" disabled={busy} onclick={create} class="mt-3 rounded-lg border border-gold-500/50 bg-gold-500/10 px-4 py-2 text-sm text-gold-300 hover:bg-gold-500/20 disabled:opacity-50">
        {t('share.create')}
      </button>
    {/if}
    {#if error}<p class="mt-2 text-sm text-rose-300" role="alert">{error}</p>{/if}
  </Card>
{/if}
