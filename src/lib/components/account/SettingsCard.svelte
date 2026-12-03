<script lang="ts">
  import Card from '#lib/components/ui/Card.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { i18n, LOCALES, t, type Locale } from '#lib/i18n/index.svelte.ts';
  import { theme, type ThemePreference } from '#lib/stores/theme.svelte.ts';

  const themes = $derived<{ value: ThemePreference; label: string }[]>([
    { value: 'dark', label: t('theme.dark') },
    { value: 'light', label: t('theme.light') },
    { value: 'system', label: t('theme.system') }
  ]);

  // SegmentedControl binds a value; mirror the stores so a click persists the choice.
  let locale = $state<Locale>(i18n.locale);
  let preference = $state<ThemePreference>(theme.preference);
  $effect(() => {
    if (locale !== i18n.locale) i18n.set(locale);
  });
  $effect(() => {
    if (preference !== theme.preference) theme.set(preference);
  });
</script>

<Card title={t('account.settings')}>
  <div class="space-y-4">
    <div>
      <p class="mb-1.5 text-xs font-medium text-slate-400">{t('account.language')}</p>
      <SegmentedControl options={LOCALES} bind:value={locale} label={t('account.language')} />
    </div>
    <div>
      <p class="mb-1.5 text-xs font-medium text-slate-400">{t('account.theme')}</p>
      <SegmentedControl options={themes} bind:value={preference} label={t('account.theme')} />
    </div>
  </div>
</Card>
