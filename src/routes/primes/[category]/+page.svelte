<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import PrimeTracker from '#lib/components/primes/PrimeTracker.svelte';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

{#if !data.tab}
  <StatusMessage kind="empty" message={t('primes.emptyCategory')} />
{:else}
  <PrimeTracker items={data.tab.items} label={t('primes.collected', { label: data.tab.label })} />
{/if}
