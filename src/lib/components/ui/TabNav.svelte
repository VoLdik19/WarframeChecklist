<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import { isPathActive } from '#lib/utils/nav.ts';
  import type { TabLink } from '#lib/types/ui.ts';

  interface Props {
    tabs: TabLink[];
    label: string;
  }

  let { tabs, label }: Props = $props();

  const isActive = (tab: TabLink) => isPathActive(page.url.pathname, tab.href, tab.exact);

  let list: HTMLUListElement | undefined = $state();

  // Keep the active tab visible when the row overflows (mobile).
  $effect(() => {
    void page.url.pathname;
    list?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  });
</script>

<!-- Underlined tabs on a full-width rule; scrolls horizontally on narrow screens without clipping. -->
<nav aria-label={label} class="border-b border-void-700">
  <ul
    bind:this={list}
    class="-mb-px flex gap-1 overflow-x-auto [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-24px),transparent)] [scrollbar-width:none] md:[mask-image:none]"
  >
    {#each tabs as tab (tab.href)}
      {@const active = isActive(tab)}
      <li class="shrink-0">
        <a
          href={resolve(tab.href as '/')}
          aria-current={active ? 'page' : undefined}
          class="flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition {active
            ? 'border-gold-500 text-gold-300'
            : 'border-transparent text-slate-400 hover:border-void-700 hover:text-slate-100'}"
        >
          {tab.label}
          {#if tab.hint}
            <span
              class="rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums {active
                ? 'bg-gold-500/15 text-gold-300'
                : 'bg-void-800 text-slate-500'}">{tab.hint}</span
            >
          {/if}
        </a>
      </li>
    {/each}
  </ul>
</nav>
