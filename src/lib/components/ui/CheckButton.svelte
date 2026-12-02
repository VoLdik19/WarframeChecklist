<script lang="ts">
  interface Props {
    checked: boolean;
    label: string;
    onToggle: () => void;
  }

  let { checked, label, onToggle }: Props = $props();
</script>

<button
  type="button"
  role="checkbox"
  aria-checked={checked}
  aria-label={label}
  onclick={onToggle}
  class="grid size-6 shrink-0 place-items-center rounded-md border transition {checked
    ? 'border-emerald-400 bg-emerald-500 text-void-950'
    : 'border-void-700 bg-void-800 text-transparent hover:border-gold-500'}"
>
  <svg viewBox="0 0 20 20" fill="currentColor" class="size-4" aria-hidden="true">
    <path fill-rule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.58l7.3-7.3a1 1 0 0 1 1.4 0Z" clip-rule="evenodd" />
  </svg>
</button>
