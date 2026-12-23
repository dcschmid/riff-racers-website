# Moving the site to riffcharged-racing.brimframe.de

The game was renamed from Riff Racers to **Riffcharged Racing** on 2026-12-22. This is the order for moving the website
to its new address without broken links. Steps 1, 2, 3 and 5 were done on
2026-12-23. **Open: Fathom's allowed domains (step 3, first point), the redirect of the old address (step 4), the privacy
policy (step 5) and step 6.** They need the owner.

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

Create a second static site in Render. It contains no page, so every path falls through to the redirect rules.

| Field             | Value                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------- |
| Name              | `riff-racers-redirect`                                                                      |
| Repository        | this one, branch `main`, auto-deploy off                                                    |
| Build command     | `mkdir -p redirect && echo "Moved to riffcharged-racing.brimframe.de" > redirect/moved.txt` |
| Publish directory | `redirect`                                                                                  |
| Rule 1 (Redirect) | `/` to `https://riffcharged-racing.brimframe.de/`                                           |
| Rule 2 (Redirect) | `/*` to `https://riffcharged-racing.brimframe.de/*`                                         |

Test it on its own `onrender.com` address **before** the domain moves. Render's docs allow both rules, but `/` on a site
without an `index.html` is not described there, so look at the first line in particular:

```bash
OLD=https://riff-racers-redirect.onrender.com   # afterwards: https://riff-racers.brimframe.de
for p in / /game/ /worlds/metal-world/tracks/iron-chorus/ '/faq/?a=1&b=2' /roadmap/ /drivers/mika-blaze/ \
  /devlog/riff-racers-thunderforge/ /press-kit/files/riff-racers-logo.png /worlds/metal-world-1 /sitemap.xml; do
  curl -s -o /dev/null -w "%{http_code} $p -> %{redirect_url}\n" "$OLD$p"
  curl -sL -o /dev/null -w "    ends at %{http_code} %{url_effective} after %{num_redirects} redirect(s)\n" "$OLD$p"
done
```

Every line must say 301 with the same path and query, and end at 200. Then, at a quiet time (the old address has no
service for the moment between the two steps):

1. Take `riff-racers.brimframe.de` out of `render.yaml`, push, and check in the `riff-racers` service that it is gone from
   Custom Domains (remove it there if not).
2. Add `riff-racers.brimframe.de` to `riff-racers-redirect` and verify it. Run the loop above against the old address.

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
(`datenschutz.astro`) is left out on purpose: it names "the Riff Racers website at riff-racers.brimframe.de" and the owner
decides on legal text. Suggested: "the Riffcharged Racing website (formerly Riff Racers) at
riffcharged-racing.brimframe.de", and "the Riffcharged Racing website" in the five later places, with a new revision date.

## 6. Afterwards

- `pnpm run smoke https://riffcharged-racing.brimframe.de --production` and `pnpm run links:check`.
- Search Console: add the new address, submit its sitemap, use **Change of Address** on the old one.
- Remove the old domain from Fathom's allowed domains once no visits arrive there.

## Going back

Until step 4 both addresses serve the site: revert the commit of step 3 and push. After step 4: move the old domain back to
the `riff-racers` service first, then revert. Browsers remember a 301, so do not start step 4 before step 3 has been
live and checked.
