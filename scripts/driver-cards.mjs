// Link-preview cards of the drivers: `node scripts/driver-cards.mjs [out-dir]` (default src/assets/media/previews).
// It draws one 1200x630 JPEG per published driver (portrait, name, epithet, logo) and one of the whole field, from the
// files and the text that the site already uses. Run it again when a portrait, a name or an epithet changes, look at the
// result, and record it in the media entries `preview-*`. It writes images only and is never part of the build.
/* global document -- used only inside page.evaluate */
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { firefox } from '@playwright/test';
import { parse } from 'yaml';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = resolve(process.argv[2] ?? join(root, 'src/assets/media/previews'));
const asset = (file) => join(root, 'src/assets', file);
const dataUri = (file, mime) => `data:${mime};base64,${readFileSync(asset(file), 'base64')}`;
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const drivers = readdirSync(join(root, 'src/content/drivers'))
  .filter((name) => name.endsWith('.md'))
  .map((name) => ({
    id: name.slice(0, -3),
    ...parse(readFileSync(join(root, 'src/content/drivers', name), 'utf8').split(/^---$/m)[1]),
  }))
  .filter((driver) => driver.publish === 'published')
  .sort((a, b) => a.order - b.order);
const portrait = (driver) => dataUri(`media/drivers/${driver.id}.png`, 'image/png');
const logo = dataUri('brand/riffcharged-racing-logo.webp', 'image/webp');

// The brand's own colours (src/styles/tokens.css): night surface, pink and cyan glow, the pink-cyan-orange edge.
const page = (body) => `<!doctype html><html lang="en"><meta charset="utf-8"><style>
  @font-face { font-family: Lato; font-weight: 900; font-style: italic; src: url(${dataUri('fonts/lato/lato-latin-900-italic.woff2', 'font/woff2')}); }
  * { box-sizing: border-box; margin: 0; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; color: #fff; font: italic 900 32px Lato;
    background: radial-gradient(60% 90% at 85% 40%, #0ad9ff55, transparent), radial-gradient(60% 90% at 45% 100%, #ff0fa655, transparent), #17131f; }
  body::after { content: ''; position: absolute; inset: auto 0 0; height: 12px; background: linear-gradient(90deg, #ff0fa6, #0ad9ff, #ff7a14); }
  /* The back row stands above the lower edge: it fades out downwards as well. */
  .back .portrait { mask-image: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent), linear-gradient(0deg, transparent, #000 40%); mask-composite: intersect; }
  .logo { position: absolute; }
  .text { position: absolute; left: 64px; bottom: 84px; width: 640px; text-transform: uppercase; }
  .name { font-size: 104px; line-height: 0.95; }
  .epithet { margin-top: 24px; color: #c9c3d6; letter-spacing: 0.06em; }
  /* Some portraits are cut at the sides of their file; the edges fade out instead. */
  .portrait { position: absolute; bottom: 0; mask-image: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent); }
</style>${body}`;

const card = (driver) =>
  page(`<img class="logo" style="left:52px;top:44px;width:390px" src="${logo}">
  <img class="portrait" style="right:56px;height:600px" src="${portrait(driver)}">
  <div class="text"><p class="name">${escape(driver.name)}</p><p class="epithet">${escape(driver.epithet ?? '')}</p></div>`);

// The whole field like a team photo: every second driver stands in the back row.
const field = () => {
  const row = (list, left, step, height, bottom) =>
    list
      .map(
        (d, i) =>
          `<img class="portrait" style="left:${left + i * step}px;height:${height}px;bottom:${bottom}px" src="${portrait(d)}">`,
      )
      .join('');
  const back = drivers.filter((_, i) => i % 2 === 1);
  const front = drivers.filter((_, i) => i % 2 === 0);
  return page(`<img class="logo" style="left:420px;top:18px;width:360px" src="${logo}">
  <div class="back">${row(back, 79, 176, 330, 150)}</div>${row(front, -20, 176, 360, 0)}`);
};

mkdirSync(out, { recursive: true });
const browser = await firefox.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, html] of [
  ...drivers.map((driver) => [`driver-${driver.id}`, card(driver)]),
  ['drivers', field()],
]) {
  await tab.setContent(html);
  await tab.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  await tab.screenshot({ path: join(out, `${name}.jpg`), type: 'jpeg', quality: 86 });
}
await browser.close();
console.log(`driver-cards: ${drivers.length + 1} image(s) in ${out}`);
