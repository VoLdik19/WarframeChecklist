<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import NoteTabs from '#lib/components/notes/NoteTabs.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
</script>

<PageHeader title={t('nav.notes')} description={t('notes.description')} />
<NoteTabs />
