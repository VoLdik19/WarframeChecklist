const CDN = 'https://cdn.warframestat.us/img';

/** Resolves a WFItems `imageName` to the official WFCD CDN. */
export const itemImageUrl = (imageName: string | null | undefined) => (imageName ? `${CDN}/${imageName}` : null);
