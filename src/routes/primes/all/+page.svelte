<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import PrimeTracker from '#lib/components/primes/PrimeTracker.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<PrimeTracker items={data.items} label={t('primes.collected', { label: t('primes.everythingLabel') })} />
