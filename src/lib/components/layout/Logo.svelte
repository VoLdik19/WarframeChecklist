<script lang="ts">
  import { resolve } from '$app/paths';
</script>

<a href={resolve('/')} aria-label="Warframe Checklist" class="flex shrink-0 items-center gap-2 font-bold tracking-wide text-gold-400 hover:text-gold-300">
  <svg viewBox="0 0 32 32" class="size-7" aria-hidden="true">
    <path d="M16 2 28 9v14L16 30 4 23V9z" fill="none" stroke="currentColor" stroke-width="2" />
    <circle cx="16" cy="16" r="5" fill="currentColor" />
  </svg>
  <!-- On tablets the nav needs the room, so only the emblem is shown there. -->
  <span class="text-lg whitespace-nowrap md:hidden lg:inline">Warframe <span class="text-slate-100">Checklist</span></span>
</a>
