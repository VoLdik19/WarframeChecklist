<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import MasteryTracker from '#lib/components/mastery/MasteryTracker.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<MasteryTracker items={data.items} label={t('mastery.mastered', { label: t('mastery.everythingLabel') })} />
