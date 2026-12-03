<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import TabNav from '#lib/components/ui/TabNav.svelte';
  import { primeTabCompletion } from '#lib/domain/summary.ts';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();
  const tabs = $derived([
    { href: '/primes', label: t('common.overviewTab'), exact: true },
    ...data.tabs.map((t) => {
      const c = primeTabCompletion(t);
      return { href: `/primes/${t.id}`, label: t.label, hint: `${c.done}/${c.total}` };
    })
  ]);
</script>

<PageHeader title="Prime parts" description={t('primes.description')} />
<div class="mb-6"><TabNav {tabs} label={t('primes.tabsLabel')} /></div>
{@render children()}
