<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import StatusMessage from '#lib/components/ui/StatusMessage.svelte';
  import { t } from '#lib/i18n/index.svelte.ts';
  import { sharedView } from '#lib/stores/shared-view.svelte.ts';

  // /share/?id=<link id> – switches the app to the shared (read-only) progress and opens the overview.
  let invalid = $state(false);
  $effect(() => {
    if (sharedView.enter(page.url.searchParams.get('id') ?? '')) void goto(resolve('/'), { replaceState: true });
    else invalid = true;
  });
</script>

{#if invalid}
  <StatusMessage kind="error" message={t('share.invalid')} />
{:else}
  <StatusMessage kind="loading" message={t('common.loading')} />
{/if}
