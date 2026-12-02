<script lang="ts">
  import MagicLinkForm from '#lib/components/account/MagicLinkForm.svelte';
  import Card from '#lib/components/ui/Card.svelte';
  import PageHeader from '#lib/components/ui/PageHeader.svelte';
  import { auth } from '#lib/stores/auth.svelte.ts';
  import { progress } from '#lib/stores/progress.svelte.ts';
</script>

<PageHeader title="Účet a synchronizace" description="Bez přihlášení se progress ukládá jen do tohoto prohlížeče. Po přihlášení se uloží do Supabase a lokální záznamy se automaticky nahrají do účtu." />

<div class="grid max-w-3xl gap-4 md:grid-cols-2">
  <Card title="Úložiště">
    <p class="text-sm text-slate-200">{progress.storageLabel}</p>
    <p class="mt-1 text-xs text-slate-500">Stav: {progress.status}</p>
    {#if progress.error}<p class="mt-2 text-sm text-rose-300" role="alert">{progress.error}</p>{/if}
  </Card>

  <Card title="Přihlášení">
    {#if !auth.enabled}
      <p class="text-sm text-slate-400">
        Supabase není nakonfigurováno (chybí <code>PUBLIC_SUPABASE_URL</code> / <code>PUBLIC_SUPABASE_ANON_KEY</code>). Aplikace běží v lokálním režimu.
      </p>
    {:else if !auth.ready}
      <p class="text-sm text-slate-400">Načítám…</p>
    {:else if auth.user}
      <p class="text-sm text-slate-200">Přihlášen jako <span class="text-gold-300">{auth.user.email}</span></p>
      <button type="button" onclick={() => auth.signOut()} class="mt-3 rounded-lg border border-void-700 px-4 py-2 text-sm text-slate-300 hover:border-rose-400 hover:text-rose-300">
        Odhlásit
      </button>
    {:else}
      <MagicLinkForm />
    {/if}
  </Card>
</div>
