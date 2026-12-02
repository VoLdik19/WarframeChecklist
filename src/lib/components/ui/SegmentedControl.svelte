<script lang="ts" generics="T extends string">
  interface Props {
    options: { value: T; label: string }[];
    value: T;
    label: string;
  }

  let { options, value = $bindable(), label }: Props = $props();
</script>

<div role="radiogroup" aria-label={label} class="inline-flex rounded-lg border border-void-700 bg-void-800 p-0.5">
  {#each options as option (option.value)}
    <button
      type="button"
      role="radio"
      aria-checked={value === option.value}
      onclick={() => (value = option.value)}
      class="rounded-md px-3 py-1.5 text-xs font-medium transition {value === option.value
        ? 'bg-gold-500 text-void-950'
        : 'text-slate-400 hover:text-slate-100'}"
    >
      {option.label}
    </button>
  {/each}
</div>
