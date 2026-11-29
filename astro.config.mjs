import { defineConfig, fontProviders } from 'astro/config';

// Static output is the default; no adapter, no SSR, no i18n routing (English only).
// `site` must match SITE.url in src/config/site.ts (guarded by tests/site-config.test.ts).
// ASTRO_OUT_DIR lets the browser tests build a style-guide variant without touching dist/.
export default defineConfig({
  site: 'https://riff-racers.brimframe.de',
  output: 'static',
  trailingSlash: 'always',
  outDir: process.env.ASTRO_OUT_DIR ?? './dist',
  devToolbar: { enabled: false },
  // Self-hosted, committed font files (OFL-1.1); see src/assets/fonts/README.md.
  // Lato is the game's UI family and the itch.io page font. Latin subset only (English only).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Lato',
      cssVariable: '--font-lato',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            weight: 400,
            style: 'normal',
            src: ['./src/assets/fonts/lato/lato-latin-400-normal.woff2'],
          },
          {
            weight: 700,
            style: 'normal',
            src: ['./src/assets/fonts/lato/lato-latin-700-normal.woff2'],
          },
          {
            weight: 900,
            style: 'italic',
            src: ['./src/assets/fonts/lato/lato-latin-900-italic.woff2'],
          },
        ],
      },
    },
  ],
});
