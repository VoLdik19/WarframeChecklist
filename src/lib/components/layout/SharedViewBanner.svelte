<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import { sharedView } from '#lib/stores/shared-view.svelte.ts';
</script>

<!-- Shown on every page while you look at someone else's progress from a share link. -->
{#if sharedView.id}
  <div class="border-b border-sky-500/30 bg-sky-500/10">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-sm">
      {#if progress.status === 'error'}
        <span class="text-rose-300" role="alert">{t('share.invalid')}</span>
      {:else}
        <span class="text-sky-200">{t('share.viewing')}</span>
      {/if}
      <button type="button" class="text-xs font-medium text-sky-300 hover:underline" onclick={() => sharedView.exit()}>
        {t('share.exit')}
      </button>
    </div>
  </div>
{/if}
