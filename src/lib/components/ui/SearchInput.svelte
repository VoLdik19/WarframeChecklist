<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  interface Props {
    value: string;
    placeholder?: string;
  }

  let { value = $bindable(), placeholder = t('common.search') }: Props = $props();
</script>

<label class="relative block w-full sm:max-w-xs">
  <span class="sr-only">{placeholder}</span>
  <svg class="pointer-events-none absolute top-2.5 left-3 size-4 text-slate-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 3.4 9.83l3.63 3.64a.75.75 0 1 0 1.06-1.06l-3.64-3.63A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" clip-rule="evenodd" />
  </svg>
  <input
    type="search"
    bind:value
    {placeholder}
    class="w-full rounded-lg border border-void-700 bg-void-800 py-2 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-gold-500 focus:outline-none"
  />
</label>
