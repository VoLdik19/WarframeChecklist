<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import UserAvatar from '#lib/components/account/UserAvatar.svelte';
  import { displayName } from '#lib/domain/user.ts';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';
  import { isPathActive } from '#lib/utils/nav.ts';

  const active = $derived(isPathActive(page.url.pathname, '/account'));
  const dot = $derived(
    progress.status === 'error'
      ? 'bg-rose-500'
      : progress.status !== 'idle'
        ? 'animate-pulse bg-gold-500'
        : auth.user
          ? 'bg-emerald-400'
          : 'bg-slate-500'
  );
  const status = $derived(
    progress.status === 'error'
      ? t('sync.error')
      : progress.status === 'loading'
        ? t('sync.loading')
        : progress.status === 'saving'
          ? t('sync.saving')
          : auth.user
            ? t('sync.synced')
            : t('sync.local')
  );
</script>

<a
  href={resolve('/account')}
  aria-current={active ? 'page' : undefined}
  title={progress.error ?? `${status} · ${t(progress.storageLabel)}`}
  class="flex items-center gap-2 shrink-0 rounded-full border py-1 pr-3 pl-1 text-xs md:pr-1 xl:pr-3 transition {active
    ? 'border-gold-500/60 bg-gold-500/10 text-gold-300'
    : 'border-void-700 bg-void-900 text-slate-300 hover:border-gold-500/50'}"
>
  <span class="relative">
    <UserAvatar user={auth.user} />
    <span class="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-void-900 {dot}"></span>
  </span>
  <!-- Between md and xl the top nav needs the room, so only the avatar is shown (name stays in the tooltip). -->
  <span class="leading-tight md:hidden xl:block">
    <span class="block font-medium">{auth.user ? displayName(auth.user) || t('nav.account') : t('nav.account')}</span>
    <span class="block text-[10px] text-slate-500">{status}</span>
  </span>
</a>
