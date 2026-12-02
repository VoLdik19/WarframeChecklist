import { resolve } from '$app/paths';

const normalize = (p: string) => p.replace(/\/+$/, '') || '/';

/**
 * Whether `href` (an app path like "/primes") is the current page.
 * Root and `exact` links only match exactly; others also match their sub-pages.
 */
export function isPathActive(pathname: string, href: string, exact = false): boolean {
  const current = normalize(pathname);
  const target = normalize(resolve(href as '/'));
  if (exact || target === normalize(resolve('/'))) return current === target;
  return current === target || current.startsWith(`${target}/`);
}
