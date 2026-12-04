<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import TabNav from '#lib/components/ui/TabNav.svelte';
  import { primeTabCompletion, sumCompletion } from '#lib/domain/summary.ts';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();
  const tabs = $derived.by(() => {
    const categories = data.tabs.map((tab) => ({ tab, completion: primeTabCompletion(tab) }));
    const all = sumCompletion(categories.map((c) => c.completion));
    return [
      { href: '/primes/all', label: t('common.everythingTab'), hint: `${all.done}/${all.total}` },
      ...categories.map(({ tab, completion }) => ({
        href: `/primes/${tab.id}`,
        label: tab.label,
        hint: `${completion.done}/${completion.total}`
      }))
    ];
  });
</script>

<!-- The heading links to the overview (/primes), so the tab row needs no separate "Overview" tab. -->
<PageHeader title="Prime parts" href="/primes" description={t('primes.description')} />
<div class="mb-6"><TabNav {tabs} label={t('primes.tabsLabel')} /></div>
{@render children()}
