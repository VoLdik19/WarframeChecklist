import { cs, type MessageKey } from './cs.ts';
import { en } from './en.ts';

export type Locale = 'cs' | 'en';
export type { MessageKey };

/** Text in both languages – used for content that comes from data (mod groups, sections…). */
export type LocalizedText = Record<Locale, string>;

export const LOCALES: { value: Locale; label: string }[] = [
  { value: 'cs', label: 'Čeština' },
  { value: 'en', label: 'English' }
];

const DICTIONARIES: Record<Locale, Record<MessageKey, string>> = { cs, en };
const INTL_LOCALE: Record<Locale, string> = { cs: 'cs-CZ', en: 'en-GB' };
const STORAGE_KEY = 'wfcomp.locale';

function initialLocale(): Locale {
  if (typeof localStorage === 'undefined') return 'cs';
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'cs' || saved === 'en') return saved;
  return navigator.language?.toLowerCase().startsWith('cs') ? 'cs' : 'en';
}

/** Reactive current language; everything rendered through `t()` updates when it changes. */
class I18n {
  locale = $state<Locale>(initialLocale());

  /** BCP 47 tag for Intl formatting (dates, numbers). */
  get intl(): string {
    return INTL_LOCALE[this.locale];
  }

  set(locale: Locale) {
    this.locale = locale;
    localStorage.setItem(STORAGE_KEY, locale);
    document.documentElement.lang = locale;
  }
}

export const i18n = new I18n();

/** Translates a key; `{name}` placeholders are filled from `params`. */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const text = DICTIONARIES[i18n.locale][key] ?? cs[key] ?? key;
  return params ? text.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? `{${name}}`)) : text;
}

/** Picks the current language from a data-provided text (falls back to Czech, then to a plain string). */
export function tr(text: LocalizedText | string): string {
  return typeof text === 'string' ? text : (text[i18n.locale] ?? text.cs);
}

/** Locale-aware number formatting (1 000 vs 1,000). */
export const formatNumber = (value: number) => value.toLocaleString(i18n.intl);
