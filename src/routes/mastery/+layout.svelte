<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import TabNav from '#lib/components/ui/TabNav.svelte';
  import { masteryTabCompletion, sumCompletion } from '#lib/domain/summary.ts';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();
  const tabs = $derived.by(() => {
    const categories = data.tabs.map((tab) => ({ tab, completion: masteryTabCompletion(tab) }));
    const all = sumCompletion(categories.map((c) => c.completion));
    return [
      { href: '/mastery/all', label: t('common.everythingTab'), hint: `${all.done}/${all.total}` },
      ...categories.map(({ tab, completion }) => ({
        href: `/mastery/${tab.id}`,
        label: tab.label,
        hint: `${completion.done}/${completion.total}`
      }))
    ];
  });
</script>

<!-- The heading links to the overview (/mastery), so the tab row needs no separate "Overview" tab. -->
<PageHeader title="Mastery" href="/mastery" description={t('mastery.description')} />
<div class="mb-6"><TabNav {tabs} label={t('mastery.tabsLabel')} /></div>
{@render children()}
