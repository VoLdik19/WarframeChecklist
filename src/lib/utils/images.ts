/** Original WFCD image (redirects to the full-size PNG in the warframe-items repo, ~100 kB each). */
const CDN = 'https://cdn.warframestat.us/img';

/**
 * Free open-source image proxy (wsrv.nl, Cloudflare-cached) that resizes and converts to WebP,
 * so a 48 px icon costs a few kB instead of the 512 px original.
 */
const RESIZE_PROXY = 'https://wsrv.nl/';

/** Device pixel ratios offered in `srcset`; the browser picks the one matching the display. */
const DENSITIES = [1, 2, 3] as const;

export const itemImageUrl = (imageName: string | null | undefined) => (imageName ? `${CDN}/${imageName}` : null);

/** URL of the image resized to a `px × px` box (never enlarged, aspect ratio kept). */
export function resizedImageUrl(imageName: string, px: number): string {
  const params = new URLSearchParams({
    url: `${CDN}/${imageName}`,
    w: String(px),
    h: String(px),
    fit: 'contain',
    we: '', // without enlargement
    output: 'webp',
    q: '80'
  });
  return `${RESIZE_PROXY}?${params}`;
}

export interface ResponsiveImage {
  src: string;
  srcset: string;
}

/**
 * `src` + density `srcset` for an image rendered at `cssPx` CSS pixels.
 * On a 1× screen the browser downloads `cssPx`, on a 2× (retina/phone) screen `2 × cssPx`, etc.
 */
export function responsiveImage(imageName: string | null | undefined, cssPx: number): ResponsiveImage | null {
  if (!imageName) return null;
  return {
    src: resizedImageUrl(imageName, cssPx),
    srcset: DENSITIES.map((d) => `${resizedImageUrl(imageName, cssPx * d)} ${d}x`).join(', ')
  };
}
