/** The API spells some store names letter by letter ("M P V Sevagoth…") – join those initials. */
export const prettyItemName = (name: string) => name.replace(/\b([A-Z]) (?=[A-Z]\b)/g, '$1');
