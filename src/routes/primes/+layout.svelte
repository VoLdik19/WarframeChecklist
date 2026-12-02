<script lang="ts">
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import TabNav from '#lib/components/ui/TabNav.svelte';
  import { primeTabCompletion } from '#lib/domain/summary.ts';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();
  const tabs = $derived([
    { href: '/primes', label: 'Přehled', exact: true },
    ...data.tabs.map((t) => {
      const c = primeTabCompletion(t);
      return { href: `/primes/${t.id}`, label: t.label, hint: `${c.done}/${c.total}` };
    })
  ]);
</script>

<PageHeader title="Prime parts" description="Zapiš si každou získanou prime součástku. Díly, které recept potřebuje vícekrát, mají počítadlo." />
<div class="mb-6"><TabNav {tabs} label="Kategorie prime itemů" /></div>
{@render children()}
