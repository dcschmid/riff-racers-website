// Minimal static file server for the browser tests: `node serve.mjs <dir> <port>` or several
// `node serve.mjs <dir>:<port> <dir>:<port>`.
// Behaves like a plain static host: directory index, 404.html with a 404 status.
// Deliberately not `astro preview`, which can daemonise itself in agent/CI environments.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const args = process.argv.slice(2);
const targets = args.some((a) => a.includes(':'))
  ? args.map((a) => a.split(':'))
  : [[args[0] ?? 'dist', args[1] ?? '4322']];
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

async function resolveFile(root, urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const target = resolve(join(root, normalize(decoded)));
  if (target !== root && !target.startsWith(root + sep)) return null; // path traversal
  const info = await stat(target).catch(() => null);
  if (info?.isDirectory()) return join(target, 'index.html');
  return info ? target : null;
}

for (const [dir, port] of targets) {
  const root = resolve(dir);
  createServer(async (req, res) => {
    try {
      let file = await resolveFile(root, req.url ?? '/');
      let status = 200;
      if (!file || !(await stat(file).catch(() => null))) {
        file = join(root, '404.html');
        status = 404;
      }
      const body = await readFile(file);
      res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(500).end('Internal error');
    }
  }).listen(Number(port), '127.0.0.1', () => console.log(`serving ${root} on ${port}`));
}
