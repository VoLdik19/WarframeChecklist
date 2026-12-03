import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/**
 * Hash of the generated data bundle (static/data/*.json). It is appended to the data URLs so a new
 * deploy never mixes fresh code with JSON cached by the browser/CDN (GitHub Pages caches for 10 min).
 */
function dataVersion(dir = 'static/data'): string {
  if (!existsSync(dir)) return 'dev';
  const hash = createHash('sha256');
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'meta.json').sort()) {
    hash.update(file).update(readFileSync(`${dir}/${file}`, 'utf8'));
  }
  return hash.digest('hex').slice(0, 10);
}

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      // Static output; 404.html doubles as SPA fallback for hosts like GitHub Pages / Netlify.
      adapter: adapter({ fallback: '404.html' }),
      // Set BASE_PATH (e.g. "/WarframeChecklist") when hosting in a sub-folder.
      paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` }
    })
  ],
  define: {
    __DATA_VERSION__: JSON.stringify(dataVersion())
  },
  // Expose PUBLIC_* variables via import.meta.env so missing values are simply undefined (local-only mode).
  envPrefix: ['VITE_', 'PUBLIC_']
});
