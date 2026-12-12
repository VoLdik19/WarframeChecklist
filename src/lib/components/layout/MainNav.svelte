<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { NAV_LINKS } from '#lib/config/navigation.ts';
  import { sharedView } from '#lib/stores/shared-view.svelte.ts';
  import { isPathActive } from '#lib/utils/nav.ts';

  interface Props {
    /** `top` = desktop header links, `bottom` = mobile tab bar. */
    variant: 'top' | 'bottom';
  }

  let { variant }: Props = $props();
  // Notes are private – a shared (read-only) view never shows them.
  const links = $derived(sharedView.id ? NAV_LINKS.filter((l) => l.href !== '/notes') : NAV_LINKS);
</script>

{#if variant === 'top'}
  <nav aria-label={t('nav.main')} class="flex h-full items-stretch gap-1">
    {#each links as link (link.href)}
      {@const active = isPathActive(page.url.pathname, link.href)}
      <a
        href={resolve(link.href as '/')}
        aria-current={active ? 'page' : undefined}
        class="relative flex items-center gap-2 px-2 text-sm whitespace-nowrap lg:px-3 font-medium transition {active
          ? 'text-gold-300'
          : 'text-slate-400 hover:text-slate-100'}"
      >
        <!-- Icons only from xl up: on tablets the labels alone keep the header on one line. -->
        <Icon name={link.icon} class="hidden size-[18px] shrink-0 xl:block" />
        {t(link.label)}
        <span
          class="absolute inset-x-2 -bottom-px h-0.5 rounded-full transition {active ? 'bg-gold-500' : 'bg-transparent'}"
        ></span>
      </a>
    {/each}
  </nav>
{:else}
  <nav
    aria-label={t('nav.main')}
    class="fixed inset-x-0 bottom-0 z-20 grid border-t border-void-700 bg-void-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    style:grid-template-columns="repeat({links.length}, minmax(0, 1fr))"
  >
    {#each links as link (link.href)}
      {@const active = isPathActive(page.url.pathname, link.href)}
      <a
        href={resolve(link.href as '/')}
        aria-current={active ? 'page' : undefined}
        class="flex min-w-0 flex-col items-center gap-1 px-0.5 py-2 text-center text-[10px] leading-tight font-medium {active ? 'text-gold-300' : 'text-slate-500'}"
      >
        <Icon name={link.icon} class="size-6" />
        {t(link.label)}
      </a>
    {/each}
  </nav>
{/if}
