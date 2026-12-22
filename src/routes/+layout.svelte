<script lang="ts">
  import { i18n, t } from '#lib/i18n/index.svelte.ts';
  import '../app.css';
  import { untrack, type Snippet } from 'svelte';
  import AppHeader from '#lib/components/layout/AppHeader.svelte';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import SharedViewBanner from '#lib/components/layout/SharedViewBanner.svelte';
  import { resolveProgressRepository, sharedProgressRepository } from '#lib/services/progress/connectProgress.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import { sharedView } from '#lib/stores/shared-view.svelte.ts';
  import { theme } from '#lib/stores/theme.svelte.ts';
  import { focusFromUrl, withoutFocus } from '#lib/stores/focus.svelte.ts';
  import { afterNavigate, replaceState } from '$app/navigation';
  import { page } from '$app/state';

  let { children }: { children: Snippet } = $props();

  $effect(() => auth.init());
  $effect(() => theme.init());
  $effect(() => {
    document.documentElement.lang = i18n.locale;
  });
  // `read-only` turns off the hover highlight of checkboxes etc. (the `edit-hover` variant in app.css).
  $effect(() => {
    document.documentElement.classList.toggle('read-only', progress.readOnly);
  });

  // Links like "/mods?focus=primed-ravage" jump to the item and flash it; the params are then dropped from the URL.
  afterNavigate(({ to }) => {
    if (to && focusFromUrl(to.url)) replaceState(withoutFocus(to.url), page.state);
  });

  // Re-bind the progress store whenever the signed-in user changes or a share link is opened / closed.
  $effect(() => {
    const authError = auth.error;
    if (!auth.ready) {
      if (authError) void untrack(() => progress.connect(() => Promise.reject(authError)));
      return;
    }
    const user = auth.user;
    const shareId = sharedView.id;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const connect = async () => {
      const ok = await progress.connect(() => (shareId ? sharedProgressRepository(shareId) : resolveProgressRepository(user)));
      // A share link that fails is usually revoked, so only your own progress is tried again.
      if (!ok && !stopped && !shareId) retry = setTimeout(connect, 15_000);
    };
    void untrack(connect);
    return () => {
      stopped = true;
      clearTimeout(retry);
    };
  });
</script>

<AppHeader />
<SharedViewBanner />
<main class="mx-auto max-w-7xl px-4 pt-6 pb-24 md:pb-8">
  <!-- Without this an empty list would look like lost progress. -->
  {#if progress.status === 'error' && !progress.loaded && !sharedView.id}
    <div class="mb-4"><StatusMessage kind="error" message={t('sync.loadFailed')} /></div>
  {/if}
  {@render children()}
</main>
<footer class="mx-auto max-w-7xl px-4 pb-24 text-xs text-slate-600 md:pb-8">
  {t('footer.data')} <a class="hover:text-slate-400" href="https://docs.warframestat.us" rel="noreferrer" target="_blank">Warframe Status API</a>
  &amp; <a class="hover:text-slate-400" href="https://github.com/WFCD/warframe-items" rel="noreferrer" target="_blank">@wfcd/items</a>.
  {t('footer.disclaimer')}
</footer>
