<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { OAUTH_PROVIDERS } from '#lib/config/auth.ts';
  import MagicLinkForm from './MagicLinkForm.svelte';
  import OAuthButton from './OAuthButton.svelte';
</script>

<div class="space-y-4">
  <div class="space-y-2">
    {#each OAUTH_PROVIDERS as provider (provider.id)}
      <OAuthButton {provider} />
    {/each}
  </div>

  <div class="flex items-center gap-3 text-xs text-slate-500" role="separator">
    <span class="h-px flex-1 bg-void-700"></span>{t('account.orEmail')}<span class="h-px flex-1 bg-void-700"></span>
  </div>

  <MagicLinkForm />
</div>
