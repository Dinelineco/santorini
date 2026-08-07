import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

// `__dirname` does not exist in an ESM config — resolve against import.meta.url.
const page = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url));

export default defineConfig({
  // relative base so the build works at any path (subdirectory hosting included)
  base: './',
  build: {
    rollupOptions: {
      input: {
        main:        page('index.html'),
        menu:        page('menu.html'),
        drinks:      page('drinks.html'),
        experiences: page('experiences.html'),
        gallery:     page('gallery.html'),
        events:      page('events.html'),
        reserve:     page('reserve.html'),
      },
    },
  },
});
