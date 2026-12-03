<script lang="ts">
  interface Props {
    kind: 'loading' | 'error' | 'warning' | 'empty';
    message: string;
  }

  let { kind, message }: Props = $props();
  const styles = {
    loading: 'text-slate-400',
    error: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
    warning: 'border-gold-500/40 bg-gold-500/10 text-gold-300',
    empty: 'text-slate-500'
  };
</script>

<div class="flex items-center gap-2 rounded-lg border border-void-700 p-4 text-sm {styles[kind]}" role={kind === 'error' || kind === 'warning' ? 'alert' : 'status'}>
  {#if kind === 'loading'}
    <span class="size-4 animate-spin rounded-full border-2 border-gold-500 border-t-transparent" aria-hidden="true"></span>
  {/if}
  {message}
</div>
