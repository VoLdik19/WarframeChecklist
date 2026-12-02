// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
  namespace App {}

  /** Content hash of static/data/*.json, injected by vite.config.ts for cache busting. */
  const __DATA_VERSION__: string;
}

export {};
