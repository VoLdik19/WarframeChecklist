<script lang="ts">
  import SearchInput from '#lib/components/ui/SearchInput.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { COMPLETION_FILTERS, type CompletionFilter } from '#lib/types/ui.ts';

  interface Props {
    query: string;
    filter: CompletionFilter;
    placeholder?: string;
  }

  let { query = $bindable(), filter = $bindable(), placeholder }: Props = $props();
</script>

<div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
  <SearchInput bind:value={query} {placeholder} />
  <SegmentedControl options={COMPLETION_FILTERS} bind:value={filter} label="Filtr stavu" />
</div>
