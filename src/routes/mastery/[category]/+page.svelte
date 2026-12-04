<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import MasteryTracker from '#lib/components/mastery/MasteryTracker.svelte';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

{#if !data.tab}
  <StatusMessage kind="empty" message={t('mastery.emptyCategory')} />
{:else}
  <MasteryTracker items={data.tab.items} label={t('mastery.mastered', { label: data.tab.label })} />
{/if}
