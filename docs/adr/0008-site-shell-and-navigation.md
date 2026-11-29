# ADR 0008: Site shell and navigation

- Status: accepted (work package A03, 2026-11-29)

## Decisions

- **Route registry as the source of truth** (`src/config/routes.ts`). Each route is `ready`,
  `planned` or `blocked`. Only ready routes have page files and can reach navigation. A unit test
  fails if a ready route has no page, a planned route has one, or any source file hard-codes an
  internal link to a route that is not ready. This is how "no dead navigation" is enforced rather
  than promised.
- **Native popover for the mobile menu.** A `<button popovertarget>` and a `popover` nav give Enter and
  Space toggling, Escape and click-outside closing, and focus return to the button, with no JavaScript
  and no focus trap (Tab moves through the menu and out of it). Verified in Firefox with JavaScript
  disabled. At 64rem and wider the same element is shown inline and the button is hidden. Browsers
  without the Popover API get the links inline (`@supports not selector(:popover-open)`).
- **One tiny inline script (about 230 bytes)** mirrors `aria-expanded` onto the button, because
  Playwright's accessibility snapshot showed no expanded state for a bare popover invoker. It is
  progressive enhancement only. `check:dist` allows this one script and fails on any other.
- **Status-aware action.** The header button always goes to `/download/`; only the wording changes
  with `RELEASE.alphaAvailable` ("Alpha status" or "Play Alpha"). No download is claimed while none
  exists.
- **Active state:** `aria-current="page"` on the current link, `aria-current="true"` on the section
  link when the current page is a descendant (a world page marks Worlds). The footer never marks an
  item current, so a page cannot show two active navigation items. The visual cue is an edge, not
  colour alone.
- **Sticky header** with `scroll-padding-top`, so focused or anchored content is not hidden behind it
  (WCAG 2.4.11).
- **Legal via the operator's live pages** on brimframe.de instead of copying personal data into this
  repository. The owner confirmed on 2026-11-29 that BrimFrame's imprint and privacy policy are used for
  this site.
- **No site-wide release banner.** A permanent banner adds noise; status is shown where it informs
  (home, Roadmap, Download).
- **Social card:** a 1200x630 JPEG with the unaltered banner centred on the page background (the 3:1
  banner would be cropped by preview cards, and WebP is not accepted everywhere).

## Consequences

- Adding a page means adding a registry entry and a page file; navigation, footer, breadcrumbs, tests
  and the dist gate follow.
- The mobile menu panel is positioned under a fixed-height header (`--header-h`).
- `astro:assets` output stays JavaScript-free; the only script is the one above.
