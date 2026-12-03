<script lang="ts">
  import { i18n, t } from '#lib/i18n/index.svelte.ts';
  import '../app.css';
  import type { Snippet } from 'svelte';
  import AppHeader from '#lib/components/layout/AppHeader.svelte';
  import { resolveProgressRepository } from '#lib/services/progress/connectProgress.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import { theme } from '#lib/stores/theme.svelte.ts';

  let { children }: { children: Snippet } = $props();

  $effect(() => auth.init());
  $effect(() => theme.init());
  $effect(() => {
    document.documentElement.lang = i18n.locale;
  });

  // Re-bind the progress store whenever the signed-in user changes.
  $effect(() => {
    if (!auth.ready) return;
    const user = auth.user;
    resolveProgressRepository(user)
      .then((repository) => progress.use(repository))
      .catch((e) => (progress.error = e?.message ?? String(e)));
  });
</script>

<AppHeader />
<main class="mx-auto max-w-7xl px-4 pt-6 pb-24 md:pb-8">
  {@render children()}
</main>
<footer class="mx-auto max-w-7xl px-4 pb-24 text-xs text-slate-600 md:pb-8">
  {t('footer.data')} <a class="hover:text-slate-400" href="https://docs.warframestat.us" rel="noreferrer" target="_blank">Warframe Status API</a>
  &amp; <a class="hover:text-slate-400" href="https://github.com/WFCD/warframe-items" rel="noreferrer" target="_blank">@wfcd/items</a>.
  {t('footer.disclaimer')}
</footer>
