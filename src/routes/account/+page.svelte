<script lang="ts">
  import BackupCard from '#lib/components/account/BackupCard.svelte';
  import LoginOptions from '#lib/components/account/LoginOptions.svelte';
  import ShareCard from '#lib/components/account/ShareCard.svelte';
  import SettingsCard from '#lib/components/account/SettingsCard.svelte';
  import UserSummary from '#lib/components/account/UserSummary.svelte';
  import Card from '#lib/components/ui/Card.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import { t, type MessageKey } from '#lib/i18n/index.svelte.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';

  const STATUS_TEXT: Record<typeof progress.status, MessageKey> = {
    idle: 'sync.idle',
    loading: 'sync.loading',
    saving: 'sync.saving',
    error: 'sync.error'
  };
</script>

<PageHeader title={t('account.title')} description={t('account.description')} />

<div class="grid max-w-3xl gap-4 md:grid-cols-2">
  <SettingsCard />

  <Card title={t('account.login')}>
    {#if !auth.enabled}
      <p class="text-sm text-slate-400">
        {t('account.notConfigured', { vars: 'PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY' })}
      </p>
    {:else if !auth.ready}
      <p class="text-sm text-slate-400">{t('common.loading')}</p>
    {:else if auth.user}
      <UserSummary user={auth.user} />
    {:else}
      <LoginOptions />
    {/if}
  </Card>

  <Card title={t('account.storage')}>
    <p class="text-sm text-slate-200">{t(progress.storageLabel)}</p>
    <p class="mt-1 text-xs text-slate-500">{t('account.status', { status: t(STATUS_TEXT[progress.status]) })}</p>
    {#if progress.error}<p class="mt-2 text-sm text-rose-300" role="alert">{progress.error}</p>{/if}
  </Card>

  <BackupCard />
  <ShareCard />
</div>
