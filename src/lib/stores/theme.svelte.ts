export type ThemePreference = 'dark' | 'light' | 'system';
type Theme = 'dark' | 'light';

const STORAGE_KEY = 'wfcomp.theme';

/**
 * Light/dark appearance. The chosen preference is stored per browser; `system` follows the OS.
 * app.html applies the saved theme before first paint (no flash); this store keeps it in sync afterwards.
 */
class ThemeStore {
  preference = $state<ThemePreference>(this.load());

  private load(): ThemePreference {
    if (typeof localStorage === 'undefined') return 'dark';
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'system' ? saved : 'dark';
  }

  private resolve(): Theme {
    if (this.preference !== 'system') return this.preference;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  private apply() {
    document.documentElement.dataset.theme = this.resolve();
  }

  set(preference: ThemePreference) {
    this.preference = preference;
    localStorage.setItem(STORAGE_KEY, preference);
    this.apply();
  }

  /** Applies the theme and follows OS changes while `system` is selected; returns cleanup. */
  init(): () => void {
    this.apply();
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => this.preference === 'system' && this.apply();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }
}

export const theme = new ThemeStore();
