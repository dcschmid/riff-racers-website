# Fonts: provenance and licence

One family, **Lato**, as used by the Riffcharged Racing game UI (Lato Black Italic and Lato Bold) and by the
itch.io page. Licensed under the **SIL Open Font License 1.1** (full text in `lato/OFL.txt`, copied
unchanged from the npm package). The licence declares the Reserved Font Name "Lato"; the files are
the **unmodified** Google Fonts distribution (via Fontsource) of the same 2010-2011 family the game
vendors from Debian's `fonts-lato`, so they are used under their original name.

| Use                                    | File                               | SHA-256                                                            |
| -------------------------------------- | ---------------------------------- | ------------------------------------------------------------------ |
| text                                   | `lato/lato-latin-400-normal.woff2` | `918b7dc3e2e2d015c16ce08b57bcb64d2253bafc1707658f361e72865498e537` |
| emphasis, buttons-secondary text, lead | `lato/lato-latin-700-normal.woff2` | `c447dd7677b419db7b21dbdfc6277c7816a913ffda76fd2e52702df538de0e49` |
| display, buttons                       | `lato/lato-latin-900-italic.woff2` | `d32335c2c5fd5de9ee5f3d3b1fe4d9dde14aad16eda570a35018b0ff1dc093d2` |

Source: `@fontsource/lato@5.3.0` (npm), Latin subset, fetched on 2026-11-29 with `npm pack` into an
isolated directory; the package is **not** a project dependency. Verify with `sha256sum`.

The game ships its own TTFs (`game/ui/fonts/Lato-BlackItalic.ttf`, `Lato-Bold.ttf`); the website uses
web-format files of the same family rather than copying those.

Why committed files rather than a remote provider: builds are reproducible and offline, nothing is
fetched from a third-party host, and provenance is reviewable in git.

To update: fetch the new package version the same way, replace the files and `OFL.txt`, update the
hashes, and re-run `pnpm run verify` and `pnpm run test:capture`. Do not subset or convert the files
without re-checking the licence's modified-version terms.
