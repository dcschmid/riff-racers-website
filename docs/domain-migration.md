# Moving the site to riffcharged-racing.brimframe.de

The game was renamed from Riff Racers to **Riffcharged Racing** on 2026-12-22. This is the order for moving the website
to its new address without broken links. Steps 1, 2, 3 and 5 were done on
2026-12-23, and so was the redirect service of step 4. **Open, for the owner: move the former domain to it in the Render
Dashboard (step 4), Fathom's allowed domains (step 3, first point) and step 6.**

## What was measured (2026-12-22, read only)

| Topic                    | Finding                                                                                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DNS                      | netcup zone with a wildcard: `*.brimframe.de A 216.24.57.1` (Render). `riffcharged-racing.brimframe.de` already resolves, no `AAAA`, no `CAA`. **No DNS change is needed.**              |
| HTTPS on the new address | Failed before step 1. Since the push of 2026-12-23 Render has the domain, with a certificate valid to 2027-02-20.                                                                        |
| Redirects on Render      | HTTP 301. The query string is kept; its parameters come out in alphabetical order (measured on the live `/worlds/metal-world-1` rule).                                                   |
| Redirect rules and hosts | Rules match paths, not hosts, and a rule is skipped where a file exists. The service that serves the site can therefore not redirect one of its two domains: that takes a second one.    |
| Custom domains on Render | The Hobby plan includes two; each further one costs $0.25 a month (Render's docs). `brimframe.de` and `riff-racers.brimframe.de` are already two, so expect a small charge on that plan. |
| itch.io                  | `/riffcharged-racing` answers 200. `/riff-racers` redirects to it (302), sub-pages and all.                                                                                              |

## 1. Publish the rebranding on the current address

Push this repository, then the BrimFrame repository. Name, logo and images change; canonical addresses, sitemap and
links still use `riff-racers.brimframe.de`, which keeps working.

## 2. Attach the new domain

`render.yaml` lists both domains. If the Render service `riff-racers` is managed by the Blueprint, the push adds the new
one; otherwise add it by hand: service `riff-racers`, Settings, Custom Domains, **Add Custom Domain**,
`riffcharged-racing.brimframe.de`, **Verify**. Leave the old domain where it is. Go on only when both of these pass:

```bash
curl -sSI https://riffcharged-racing.brimframe.de/game/   # HTTP/2 200, no certificate error
pnpm run smoke https://riffcharged-racing.brimframe.de
```

## 3. Make the new address the canonical one

1. Fathom, site `IAROVUNW`: add `riffcharged-racing.brimframe.de` to **Allowed domains** (keep the old one for now).
   Otherwise visits to the new address are not counted. Visitors are asked for consent again there, because the choice
   is stored per address.
2. Change the two lines that hold the origin, then `pnpm run verify`, commit, push:

   ```bash
   sed -i 's#https://riff-racers.brimframe.de#https://riffcharged-racing.brimframe.de#' src/config/site.ts astro.config.mjs
   ```

   Canonical links, Open Graph, sitemap, robots.txt, structured data, the press kit and the tests follow from them.

3. After the deploy: `pnpm run smoke https://riffcharged-racing.brimframe.de`.

## 4. Redirect the old address

`render.yaml` defines a second static site, `riff-racers-redirect`. It has no page, so every path falls through to its two
redirect rules. The push of 2026-12-23 created it. Tested on `https://riff-racers-redirect.onrender.com`: all 42 pages of
the sitemap and ten other addresses answer 301 with the same path and query, and end at 200.

**Moving the domain takes the Dashboard.** `render.yaml` already lists `riff-racers.brimframe.de` at the new service only,
but Render does not detach a domain that disappears from the file (measured 2026-12-23): it still belongs to `riff-racers`.

1. Service `riff-racers`, Settings, Custom Domains: delete `riff-racers.brimframe.de`. Leave
   `riffcharged-racing.brimframe.de` alone.
2. Service `riff-racers-redirect`, Settings, Custom Domains: **Add Custom Domain**, `riff-racers.brimframe.de`, **Verify**.
   Until the new certificate is there, the old address does not answer. DNS stays as it is.

Then check. Render's edge cache shows old pages for up to five minutes, so use an address nobody has opened:

```bash
curl -sI "https://riff-racers.brimframe.de/check-$RANDOM/" | grep -iE "^(HTTP|location)"   # 301, new host, same path
```

Keep this service, the DNS wildcard and the old domain for good: old devlog links, YouTube descriptions, GitHub releases
and search results point there.

## 5. Point the studio site at the new address

In the BrimFrame repository, after step 3:

```bash
sed -i 's/riff-racers\.brimframe\.de/riffcharged-racing.brimframe.de/g' render.yaml README.md \
  apps/brimframe/src/config/games.ts apps/brimframe/src/components/DevlogList.astro \
  apps/brimframe/src/components/Hero.astro apps/brimframe/src/pages/games.astro tests/browser/site.spec.ts
```

That covers the links and the 22 devlog redirects, which then need one hop instead of two. The privacy policy
(`datenschutz.astro`) was changed separately, with the owner's go: the new name, the new address and a new revision date
(2026-12-23).

## 6. Afterwards

- `pnpm run smoke https://riffcharged-racing.brimframe.de --production` and `pnpm run links:check`.
- Search Console: add the new address, submit its sitemap, use **Change of Address** on the old one.
- Remove the old domain from Fathom's allowed domains once no visits arrive there.

## Going back

Until step 4 both addresses serve the site: revert the commit of step 3 and push. After step 4: move the old domain back to
the `riff-racers` service first, then revert. Browsers remember a 301, so do not start step 4 before step 3 has been
live and checked.
