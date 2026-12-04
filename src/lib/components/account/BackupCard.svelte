<script lang="ts">
  import Card from '#lib/components/ui/Card.svelte';
  import { downloadBackup, importBackup } from '#lib/domain/backup.ts';
  import { t } from '#lib/i18n/index.svelte.ts';

  let input = $state<HTMLInputElement>();
  let message = $state<{ text: string; error: boolean } | null>(null);
  let busy = $state(false);

  async function onFile(e: Event & { currentTarget: HTMLInputElement }) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    busy = true;
    try {
      const count = await importBackup(file);
      message = { text: count > 0 ? t('backup.imported', { count }) : t('backup.nothingNew'), error: false };
    } catch {
      message = { text: t('backup.invalid'), error: true };
    } finally {
      busy = false;
    }
  }
</script>

<Card title={t('backup.title')}>
  <p class="text-xs text-slate-400">{t('backup.description')}</p>
  <div class="mt-3 flex flex-wrap gap-2">
    <button
      type="button"
      onclick={() => {
        downloadBackup();
        message = null;
      }}
      class="rounded-lg border border-gold-500/50 bg-gold-500/10 px-4 py-2 text-sm text-gold-300 hover:bg-gold-500/20"
    >
      {t('backup.download')}
    </button>
    <button
      type="button"
      disabled={busy}
      onclick={() => input?.click()}
      class="rounded-lg border border-void-700 px-4 py-2 text-sm text-slate-300 hover:border-gold-500/50 hover:text-gold-300 disabled:opacity-50"
    >
      {busy ? t('common.loading') : t('backup.upload')}
    </button>
    <input bind:this={input} type="file" accept="application/json,.json" class="hidden" onchange={onFile} />
  </div>
  <p class="mt-2 text-[11px] text-slate-500">{t('backup.uploadHint')}</p>
  {#if message}
    <p class="mt-2 text-sm {message.error ? 'text-rose-300' : 'text-emerald-300'}" role="status">{message.text}</p>
  {/if}
</Card>
