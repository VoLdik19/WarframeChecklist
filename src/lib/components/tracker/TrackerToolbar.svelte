<script lang="ts">
  import { t } from '#lib/i18n/index.svelte.ts';
  import SearchInput from '#lib/components/ui/SearchInput.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { COMPLETION_FILTERS, filterFromUrl, type CompletionFilter } from '#lib/types/ui.ts';

  interface Props {
    query: string;
    filter: CompletionFilter;
    placeholder?: string;
  }

  let { query = $bindable(), filter = $bindable(), placeholder }: Props = $props();
  // Overview links open a list already filtered ("?filter=missing").
  $effect(() => {
    const fromUrl = filterFromUrl();
    if (fromUrl) filter = fromUrl;
  });
  const filters = $derived(COMPLETION_FILTERS.map((f) => ({ value: f.value, label: t(f.label) })));
</script>

<div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
  <SearchInput bind:value={query} {placeholder} />
  <SegmentedControl options={filters} bind:value={filter} label={t('common.statusFilter')} />
</div>
