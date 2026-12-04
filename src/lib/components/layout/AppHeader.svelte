<script lang="ts">
  import AccountButton from './AccountButton.svelte';
  import Logo from './Logo.svelte';
  import MainNav from './MainNav.svelte';
</script>

<header class="sticky top-0 z-20 border-b border-void-700 bg-void-950/85 backdrop-blur-md">
  <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 lg:gap-6">
    <Logo />
    <div class="hidden h-full md:block"><MainNav variant="top" /></div>
    <AccountButton />
  </div>
</header>

<div class="md:hidden"><MainNav variant="bottom" /></div>
