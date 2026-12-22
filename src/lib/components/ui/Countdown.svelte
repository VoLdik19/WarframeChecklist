<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import { clock } from '#lib/stores/clock.svelte.ts';
  import { formatDuration, msUntil } from '#lib/utils/time.ts';

  interface Props {
    to: string;
  }

  let { to }: Props = $props();
  const remaining = $derived(msUntil(to, clock.now));
</script>

<time datetime={to} class="font-mono tabular-nums">
  {remaining > 0 ? formatDuration(remaining) : t('common.updating')}
</time>
