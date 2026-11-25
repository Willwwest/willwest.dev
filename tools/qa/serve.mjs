// Zero-dependency static server for the repo root that behaves like GitHub Pages:
//   /dir/            -> /dir/index.html
//   /dir             -> 301 to /dir/ (when /dir/index.html exists)
//   /page            -> /page.html (when it exists)
//   anything else    -> /404.html with status 404
// Dotfiles and dot-directories (.git, .github) are never served.
//
//   import { serve } from './serve.mjs';
//   const { url, close } = await serve();          // url = 'http://127.0.0.1:<port>' (no trailing slash)
//
//   node tools/qa/serve.mjs [--port 4173] [--host 127.0.0.1] [--root <dir>]
//   node tools/qa/serve.mjs --allow-lan [--host 0.0.0.0]    to try the site on a real phone or iPad
//
// The server listens on loopback only (127.0.0.1, ::1, localhost) unless --allow-lan is given,
// because it serves the whole checkout: tools/ sources, notes, QA reports and node_modules.
// With --allow-lan it serves only what GitHub Pages publishes (PRIVATE below is refused) and says
// so on start-up. There is no authentication either way.

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.ktx2': 'image/ktx2',
  '.bin': 'application/octet-stream',
};

// Never served to the network (--allow-lan): repo tooling and notes that are not part of the site.
// Mirrors the export-ignore lines in .gitattributes, which the Pages deploy workflow honours.
export const PRIVATE = /^\/(?:tools|node_modules)(?:\/|$)|^\/README\.md$|\/node_modules(?:\/|$)/i;
const LOOPBACK = new Set(['127.0.0.1', '::1', 'localhost', '[::1]']);
export const isLoopback = (host) => LOOPBACK.has(String(host).toLowerCase()) || /^127\.\d+\.\d+\.\d+$/.test(String(host));

export function mimeFor(file) {
  return MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
}

async function fileAt(p) {
  try {
    const s = await stat(p);
    return s.isFile() ? s : s.isDirectory() ? 'dir' : null;
  } catch {
    return null;
  }
}

export async function serve({ root = REPO_ROOT, port = 0, host = '127.0.0.1', log = false, allowLan = false } = {}) {
  if (!isLoopback(host) && !allowLan) {
    throw new Error(`refusing to listen on ${host}: this server exposes the whole checkout. Pass allowLan (--allow-lan) to serve the published site files to your network.`);
  }
  const lan = !isLoopback(host);
  const base = await realpath(path.resolve(root));

  // A symlink inside the root must not lead outside it or into a dot-directory, nor (on the
  // network) into a private folder: the check runs on the resolved path, not the URL.
  async function contained(file) {
    try {
      const real = await realpath(file);
      const rel = path.relative(base, real);
      if (lan && PRIVATE.test('/' + rel.split(path.sep).join('/'))) return false;
      return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel) && !rel.split(path.sep).some((s) => s.startsWith('.'));
    } catch {
      return false;
    }
  }

  async function resolve(pathname) {
    // Returns { file, size } | { redirect } | null (-> 404)
    const segments = pathname.split('/');
    if (segments.some((s) => s.startsWith('.') && s !== '')) return null; // dotfiles, '..'
    if (lan && PRIVATE.test(pathname)) return null; // the network only gets the published site
    const target = path.resolve(base, '.' + pathname);
    if (target !== base && !target.startsWith(base + path.sep)) return null;
    if (pathname.endsWith('/')) {
      const index = path.join(target, 'index.html');
      const s = await fileAt(index);
      return s && s !== 'dir' && (await contained(index)) ? { file: index, size: s.size } : null;
    }
    const s = await fileAt(target);
    if (s === 'dir') {
      const idx = await fileAt(path.join(target, 'index.html'));
      return idx && idx !== 'dir' && (await contained(target)) ? { redirect: pathname + '/' } : null;
    }
    if (s) return (await contained(target)) ? { file: target, size: s.size } : null;
    const html = await fileAt(target + '.html');
    if (html && html !== 'dir' && (await contained(target + '.html'))) return { file: target + '.html', size: html.size };
    return null;
  }

  function send(req, res, status, file, size) {
    const headers = {
      'Content-Type': mimeFor(file),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': 'bytes',
    };
    let start = 0;
    let end = size - 1;
    const range = status === 200 && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      if (range[1]) {
        start = Number(range[1]);
        if (range[2]) end = Math.min(Number(range[2]), size - 1);
      } else {
        start = Math.max(0, size - Number(range[2]));
      }
      if (start > end || start >= size) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` });
        return res.end();
      }
      status = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    }
    headers['Content-Length'] = size === 0 ? 0 : end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD' || size === 0) return res.end();
    createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
  }

  async function notFound(req, res) {
    const file = path.join(base, '404.html');
    const s = await fileAt(file);
    if (s && s !== 'dir' && (await contained(file))) return send(req, res, 404, file, s.size);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : 'Not found');
  }

  const server = http.createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        return res.end();
      }
      const u = new URL(req.url, 'http://localhost');
      let pathname;
      try {
        pathname = decodeURIComponent(u.pathname);
      } catch {
        res.writeHead(400);
        return res.end();
      }
      if (pathname.includes('\0')) return notFound(req, res);
      const hit = await resolve(pathname);
      if (log) console.log(`${req.method} ${u.pathname} -> ${hit ? hit.redirect ? '301' : '200' : '404'}`);
      if (!hit) return notFound(req, res);
      if (hit.redirect) {
        res.writeHead(301, { Location: encodeURI(hit.redirect) + u.search, 'Cache-Control': 'no-store' });
        return res.end();
      }
      return send(req, res, 200, hit.file, hit.size);
    } catch (err) {
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(String(err && err.message));
    }
  });
  server.keepAliveTimeout = 2000;

  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, host, ok);
  });
  const actual = server.address().port;
  return {
    url: `http://${host.includes(':') && !host.startsWith('[') ? `[${host}]` : host}:${actual}`,
    port: actual,
    close: () =>
      new Promise((ok) => {
        server.closeAllConnections?.();
        server.close(() => ok());
      }),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const opt = (name, def) => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] ? args[i + 1] : def;
  };
  const allowLan = args.includes('--allow-lan');
  const host = opt('--host', allowLan ? '0.0.0.0' : '127.0.0.1');
  let url;
  try {
    ({ url } = await serve({ root: opt('--root', REPO_ROOT), port: Number(opt('--port', 4173)), host, log: args.includes('--log'), allowLan }));
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }
  if (!isLoopback(host)) {
    console.warn(`WARNING: listening on ${host}: anyone on your network can load the site from this machine, with no password.\n` +
      '  Served: the published site files only. Refused: tools/ (sources, notes, QA reports and screenshots), node_modules, README.md and dotfiles.\n' +
      '  Stop it (Ctrl+C) when you are done testing.');
  }
  console.log(`Serving ${opt('--root', REPO_ROOT)} at ${url}/  (Ctrl+C to stop)`);
}
