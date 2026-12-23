import { defineConfig, fontProviders } from 'astro/config';

// Content Security Policy, delivered as a <meta> element with a hash for every script and style Astro emits.
// Everything comes from this site. Two exceptions, both narrow:
//  - Fathom (cdn.usefathom.com), only in a build that has a Fathom site ID: the script is added after the visitor
//    accepts analytics, and its measurement request goes to the same host.
//  - YouTube (www.youtube-nocookie.com) as a frame source, only on the devlog posts that carry a trailer
//    (src/components/post/VideoEmbed.astro adds it for its own page).
// A <meta> policy cannot carry frame-ancestors; X-Frame-Options (render.yaml) covers that.
const analytics = Boolean(process.env.PUBLIC_FATHOM_SITE_ID?.trim());
const FATHOM = 'https://cdn.usefathom.com';
const withFathom = (directive) => (analytics ? `${directive} ${FATHOM}` : directive);

// Static output is the default; no adapter, no SSR, no i18n routing (English only).
// `site` must match SITE.url in src/config/site.ts (guarded by tests/site-config.test.ts).
// ASTRO_OUT_DIR lets the browser tests build a style-guide variant without touching dist/.
export default defineConfig({
  site: 'https://riffcharged-racing.brimframe.de',
  output: 'static',
  trailingSlash: 'always',
  outDir: process.env.ASTRO_OUT_DIR ?? './dist',
  devToolbar: { enabled: false },
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        withFathom("img-src 'self' data:"),
        "font-src 'self'",
        withFathom("connect-src 'self'"),
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: analytics ? ["'self'", FATHOM] : ["'self'"] },
    },
  },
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
