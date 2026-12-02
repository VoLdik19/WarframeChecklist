<script lang="ts">
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import TabNav from '#lib/components/ui/TabNav.svelte';
  import { masteryTabCompletion } from '#lib/domain/summary.ts';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();
  const tabs = $derived([
    { href: '/mastery', label: 'Přehled', exact: true },
    ...data.tabs.map((t) => {
      const c = masteryTabCompletion(t);
      return { href: `/mastery/${t.id}`, label: t.label, hint: `${c.done}/${c.total}` };
    })
  ]);
</script>

<PageHeader title="Mastery" description="Označ vše, co máš masterované – warframy, zbraně, companiony, archwingy, necramechy i modulární vybavení z codexu." />
<div class="mb-6"><TabNav {tabs} label="Kategorie mastery" /></div>
{@render children()}
