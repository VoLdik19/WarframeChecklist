import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      // Static output; 404.html doubles as SPA fallback for hosts like GitHub Pages / Netlify.
      adapter: adapter({ fallback: '404.html' }),
      // Set BASE_PATH (e.g. "/wfcomp") when hosting in a sub-folder.
      paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` }
    })
  ],
  // Expose PUBLIC_* variables via import.meta.env so missing values are simply undefined (local-only mode).
  envPrefix: ['VITE_', 'PUBLIC_']
});
