import { SvelteSet } from 'svelte/reactivity';

const STORAGE_KEY = 'wfcomp.collapsed.v1';

/** Remembers which collapsible blocks the user closed (per browser, survives reloads). */
class CollapsedStore {
  private readonly ids: SvelteSet<string>;

  constructor() {
    let saved: string[] = [];
    if (typeof localStorage !== 'undefined') {
      try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      } catch {
        saved = [];
      }
    }
    this.ids = new SvelteSet(saved);
  }

  isCollapsed(id: string): boolean {
    return this.ids.has(id);
  }

  toggle(id: string) {
    if (this.ids.has(id)) this.ids.delete(id);
    else this.ids.add(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.ids]));
  }
}

export const collapsed = new CollapsedStore();
