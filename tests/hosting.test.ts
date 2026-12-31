import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import astroConfig from '../astro.config.mjs';
import { SITE } from '../src/config/site';
import { parseSiteId } from '../src/lib/analytics-consent';
import { REPO_ROOT } from '../src/lib/content/load-raw';

interface Service {
  type: string;
  runtime: string;
  buildCommand: string;
  staticPublishPath: string;
  domains?: string[];
  envVars: { key: string; value?: string; sync?: boolean }[];
  headers: { path: string; name: string; value: string }[];
  previews?: { generation?: string };
  routes?: { type: string; source: string; destination: string }[];
}
const blueprint = parse(readFileSync(join(REPO_ROOT, 'render.yaml'), 'utf8')) as {
  services: Service[];
};
const [service, former] = blueprint.services as [Service, Service];
const header = (path: string, name: string) =>
  service.headers.find((h) => h.path === path && h.name === name)?.value;

describe('render.yaml: the hosting contract', () => {
  it('is one static site for this domain, and its build runs the dist gate', () => {
    expect(blueprint.services).toHaveLength(2);
    expect(service.type).toBe('web');
    expect(service.runtime).toBe('static');
    expect(service.domains).toEqual([new URL(SITE.url).host]);
    expect(service.staticPublishPath).toBe('dist');
    expect(service.buildCommand).toContain('check:dist');
  });

  it('deploys on every commit: there is no CI, and Render deploys nothing after checks when no check exists', () => {
    expect((service as Service & { autoDeployTrigger?: string }).autoDeployTrigger).toBe('commit');
  });

  it('redirects the old Metal World 1 addresses to the renamed world, with and without the trailing slash', () => {
    const redirects = (service.routes ?? []).filter((r) => r.source.startsWith('/worlds/'));
    const pages = [
      '',
      '/tracks/cathedral-circuit',
      '/tracks/frostfire-run',
      '/tracks/iron-chorus',
      '/tracks/razorline-riot',
      '/tracks/thunderforge',
    ];
    for (const page of pages) {
      for (const slash of ['', '/']) {
        const rule = redirects.find((r) => r.source === `/worlds/metal-world-1${page}${slash}`);
        expect(rule?.destination, `${page}${slash}`).toBe(`/worlds/metal-world${page}/`);
      }
    }
    expect(redirects).toHaveLength(pages.length * 2);
  });

  it('redirects the press downloads that carried the former name', () => {
    expect(service.routes).toContainEqual({
      type: 'redirect',
      source: '/press-kit/files/riff-racers-*',
      destination: '/press-kit/files/riffcharged-racing-*',
    });
  });

  it('redirects what was taken off the site, because Render keeps serving the files of earlier deployments', () => {
    const rules = new Map((service.routes ?? []).map((r) => [r.source, r.destination]));
    expect(rules.get('/drivers/kira-pulse')).toBe('/drivers/');
    expect(rules.get('/drivers/kira-pulse/')).toBe('/drivers/');
    expect(rules.get('/press-kit/files/riffcharged-racing-key-art-banner.png')).toBe('/press-kit/');
  });

  it('sends the former address to the canonical one, path and all, from a service without a page', () => {
    expect(former.buildCommand).not.toContain('.html');
    expect(former.routes).toEqual([
      { type: 'redirect', source: '/', destination: `${SITE.url}/` },
      { type: 'redirect', source: '/*', destination: `${SITE.url}/*` },
    ]);
    expect(former.domains).toEqual(['riff-racers.brimframe.de']); // never the canonical host: a loop
    expect(former.previews?.generation).toBe('off');
  });

  it('creates no pull request previews, which would be public copies without protection', () => {
    expect(service.previews?.generation).toBe('off');
  });

  it('sets the security headers on every response', () => {
    expect(header('/*', 'X-Content-Type-Options')).toBe('nosniff');
    expect(header('/*', 'Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(header('/*', 'X-Frame-Options')).toBe('DENY');
    expect(header('/*', 'Cross-Origin-Opener-Policy')).toBe('same-origin');
    // HTTPS only for this host: one year, and no includeSubDomains or preload (brimframe.de has other sites).
    expect(header('/*', 'Strict-Transport-Security')).toBe('max-age=31536000');
    expect(header('/*', 'Permissions-Policy')).toMatch(
      /camera=\(\).*microphone=\(\).*geolocation=\(\)/,
    );
  });

  it('caches hashed assets for a year and never caches HTML, at both path depths', () => {
    expect(header('/_astro/*', 'Cache-Control')).toBe('public, max-age=31536000, immutable');
    for (const path of ['/*.html', '/**/*.html'])
      expect(header(path, 'Cache-Control')).toBe('public, max-age=0, must-revalidate');
  });

  it('carries no secret: only public build variables, and a valid Fathom site id', () => {
    for (const variable of service.envVars) expect(variable.key).toMatch(/^PUBLIC_/);
    const fathom = service.envVars.find((v) => v.key === 'PUBLIC_FATHOM_SITE_ID');
    expect(parseSiteId(fathom?.value)).not.toBeNull();
    // Comments may say "not a secret"; what counts is that no setting looks like one.
    const settings = readFileSync(join(REPO_ROOT, 'render.yaml'), 'utf8')
      .split('\n')
      .filter((line) => !line.trim().startsWith('#'))
      .join('\n');
    expect(settings).not.toMatch(/secret|password|token|api[_-]?key/i);
  });
});

describe('build cache', () => {
  it('clears the cached content store before every build, so a new schema field cannot fail a cached Render build', () => {
    const { scripts } = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(scripts['build']).toMatch(/^node scripts\/clear-content-store\.mjs && astro build/);
    expect(scripts['check:prod']).toMatch(/^node scripts\/clear-content-store\.mjs && /);
    expect(readFileSync(join(REPO_ROOT, 'scripts/clear-content-store.mjs'), 'utf8')).toContain(
      'data-store.json',
    );
  });
});

describe('Content Security Policy (astro.config.mjs)', () => {
  const csp = (astroConfig as { security?: { csp?: { directives?: string[] } } }).security?.csp;
  const directives = csp?.directives ?? [];

  it('is on, and starts from this site only', () => {
    expect(csp).toBeDefined();
    expect(directives).toContain("default-src 'self'");
    expect(directives).toContain("object-src 'none'");
    expect(directives).toContain("base-uri 'self'");
    expect(directives).toContain("form-action 'self'");
  });

  it('allows no unsafe source, no wildcard and no outside host without analytics', () => {
    const text = JSON.stringify(csp);
    expect(text).not.toMatch(/unsafe-eval|unsafe-inline|\*/);
    // The only outside host, Fathom, exists in a build that has a site id; the test build has none.
    expect(text).not.toContain('usefathom');
    expect(text).not.toContain('youtube');
  });
});
