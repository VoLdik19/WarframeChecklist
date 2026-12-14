/**
 * "Take me to this item": a link with `?focus=<item id>` (and optionally `&in=<element id>` to pick the block when the
 * item is listed twice, e.g. a mod in both the Eidolon and the Baro group) scrolls the list to the item and flashes it,
 * so it can be ticked right away.
 */
const FOCUS_PARAM = 'focus';
const SCOPE_PARAM = 'in';
/** How long the highlight stays (matches the `focus-flash` animation in app.css). */
const FLASH_MS = 3000;

class FocusStore {
  /** Item the page should open its collapsed blocks for; kept until the next navigation. */
  id = $state<string | null>(null);
  scope = $state<string | null>(null);

  /** Whether a block (mod group…) should open for the focused item. */
  wants(scope: string, ids: string[]) {
    return this.id !== null && (this.scope === null || this.scope === scope) && ids.includes(this.id);
  }
}

export const focus = new FocusStore();

export function focusHref(path: string, id: string, scope?: string) {
  const params = new URLSearchParams({ [FOCUS_PARAM]: id });
  if (scope) params.set(SCOPE_PARAM, scope);
  return `${path}?${params}`;
}

/**
 * Reads the focus from a URL, then waits for the item to render (collapsed blocks open on the next tick),
 * scrolls it into the middle of the screen and flashes it. Returns true when the URL asked for a focus.
 */
export function focusFromUrl(url: URL): boolean {
  const id = url.searchParams.get(FOCUS_PARAM);
  focus.id = id;
  focus.scope = url.searchParams.get(SCOPE_PARAM);
  if (!id) return false;
  const selector = `[data-focus-id="${CSS.escape(id)}"]`;
  const scoped = focus.scope ? `#${CSS.escape(focus.scope)} ${selector}` : null;
  let tries = 0;
  const find = () => {
    const el = (scoped && document.querySelector<HTMLElement>(scoped)) || document.querySelector<HTMLElement>(selector);
    if (!el) {
      if (++tries < 40) setTimeout(find, 75);
      return;
    }
    // Instant: the lists are long, a smooth scroll over thousands of pixels feels slow; the flash draws the eye.
    el.scrollIntoView({ block: 'center' });
    el.classList.remove('focus-flash');
    void el.offsetWidth; // restart the animation when the same item is focused twice
    el.classList.add('focus-flash');
    setTimeout(() => el.classList.remove('focus-flash'), FLASH_MS);
  };
  find();
  return true;
}

/** The URL without the focus params (so a reload doesn't flash again). */
export function withoutFocus(url: URL): URL {
  const clean = new URL(url);
  clean.searchParams.delete(FOCUS_PARAM);
  clean.searchParams.delete(SCOPE_PARAM);
  return clean;
}
