<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import TabNav from '#lib/components/ui/TabNav.svelte';
  import { masteryTabCompletion } from '#lib/domain/summary.ts';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();
  const tabs = $derived([
    { href: '/mastery', label: t('common.overviewTab'), exact: true },
    ...data.tabs.map((t) => {
      const c = masteryTabCompletion(t);
      return { href: `/mastery/${t.id}`, label: t.label, hint: `${c.done}/${c.total}` };
    })
  ]);
</script>

<PageHeader title="Mastery" description={t('mastery.description')} />
<div class="mb-6"><TabNav {tabs} label={t('mastery.tabsLabel')} /></div>
{@render children()}
