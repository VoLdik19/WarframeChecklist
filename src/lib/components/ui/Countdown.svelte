<script lang="ts">
  import { clock } from '#lib/stores/clock.svelte.ts';
  import { formatDuration, msUntil } from '#lib/utils/time.ts';

  interface Props {
    to: string;
    /** Text shown once the target time has passed. */
    expiredText?: string;
  }

  let { to, expiredText = 'probíhá aktualizace…' }: Props = $props();
  const remaining = $derived(msUntil(to, clock.now));
</script>

<time datetime={to} class="font-mono tabular-nums">
  {remaining > 0 ? formatDuration(remaining) : expiredText}
</time>
