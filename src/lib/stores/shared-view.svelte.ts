import { UUID } from '#lib/services/progress/shareLinks.ts';

const KEY = 'wfcomp.sharedView';

/**
 * Viewing someone else's progress from a share link. Kept for the browser tab (sessionStorage),
 * so you can move between pages; "Back to my progress" ends it.
 */
class SharedViewStore {
  id = $state<string | null>(read());

  enter(id: string) {
    if (!UUID.test(id)) return false;
    sessionStorage.setItem(KEY, id);
    this.id = id;
    return true;
  }

  exit() {
    sessionStorage.removeItem(KEY);
    this.id = null;
  }
}

function read(): string | null {
  try {
    const id = sessionStorage.getItem(KEY);
    return id && UUID.test(id) ? id : null;
  } catch {
    return null;
  }
}

export const sharedView = new SharedViewStore();
