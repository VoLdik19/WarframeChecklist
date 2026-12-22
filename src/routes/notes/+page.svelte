<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import NoteTabs from '#lib/components/notes/NoteTabs.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import { sharedView } from '#lib/stores/shared-view.svelte.ts';
</script>

<PageHeader title={t('nav.notes')} description={t('notes.description')} />
{#if sharedView.id}
  <StatusMessage kind="empty" message={t('share.notesHidden')} />
{:else if !progress.loaded}
  <!-- Writing on a page before the notes are loaded could overwrite the stored text. The layout reports a failed load. -->
  {#if progress.status === 'loading'}<StatusMessage kind="loading" message={t('common.loading')} />{/if}
{:else}
  <NoteTabs />
{/if}
