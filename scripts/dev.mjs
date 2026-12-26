// Local server that behaves like the Vercel deployment: same redirects, rewrites, headers,
// clean URLs and functions, read from vercel.json. No dependencies and no Vercel login needed.
// `vercel dev` works too, once the project is linked.
//
//   npm run dev            → http://localhost:3000
//   PORT=4000 npm run dev
//
// Code is loaded once: restart after editing api/ or lib/. CSS, JS and images in public/ are read fresh.

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const config = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"));
const publicDir = join(root, config.outputDirectory || "public");
const port = Number(process.env.PORT) || 3000;

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".json": "application/json",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};

const toRegex = (source) => new RegExp(`^${source}$`);
const headerRules = (config.headers || []).map((rule) => ({ test: toRegex(rule.source), headers: rule.headers }));

function configHeaders(pathname) {
  const out = {};
  for (const rule of headerRules) if (rule.test.test(pathname)) for (const h of rule.headers) out[h.key] = h.value;
  return out;
}

async function callFunction(name, req, res, pathname) {
  const mod = await import(pathToFileURL(join(root, "api", `${name}.js`)).href);
  const handler = mod[req.method];
  if (typeof handler !== "function") {
    res.writeHead(405, { Allow: ["GET", "POST"].filter((m) => mod[m]).join(", ") }).end("Method Not Allowed");
    return;
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const url = `http://${req.headers.host}${req.url}`;
  const request = new Request(url, {
    method: req.method,
    headers: req.headers,
    body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await handler(request);
  const headers = { ...configHeaders(pathname) };
  response.headers.forEach((value, key) => { if (key !== "set-cookie") headers[key] = value; });
  const cookies = response.headers.getSetCookie();
  if (cookies.length) headers["set-cookie"] = cookies;
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
}

async function serveFile(pathname, res) {
  const candidates = pathname.endsWith("/") ? [`${pathname}index.html`] : [pathname, `${pathname}.html`];
  for (const candidate of candidates) {
    const file = normalize(join(publicDir, decodeURIComponent(candidate)));
    if (!file.startsWith(publicDir + sep)) break; // no path traversal
    try {
      if ((await stat(file)).isFile()) {
        res.writeHead(200, { ...configHeaders(pathname), "Content-Type": TYPES[extname(file)] || "application/octet-stream" });
        res.end(await readFile(file));
        return;
      }
    } catch { /* try the next candidate */ }
  }
  res.writeHead(404, { ...configHeaders(pathname), "Content-Type": TYPES[".html"] });
  res.end(await readFile(join(publicDir, "404.html")));
}

createServer(async (req, res) => {
  const { pathname, search } = new URL(req.url, "http://localhost");
  try {
    for (const r of config.redirects || []) {
      if (toRegex(r.source).test(pathname)) {
        res.writeHead(r.permanent ? 308 : 307, { Location: r.destination + search }).end();
        return log(req, 307);
      }
    }
    let target = pathname;
    for (const r of config.rewrites || []) if (toRegex(r.source).test(pathname)) { target = r.destination; break; }

    const fn = target.match(/^\/api\/([\w-]+)$/);
    if (fn) await callFunction(fn[1], req, res, pathname);
    else await serveFile(target, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500).end("Dev server error, see the terminal");
  }
  log(req, res.statusCode);
}).listen(port, "127.0.0.1", () => {
  console.log(`\n  Aurora Coffee Co. running at http://localhost:${port}\n  Demo sign-in: member@auroracoffee.com / GoldenHour\n`);
});

function log(req, status) {
  console.log(`${new Date().toISOString().slice(11, 19)}  ${req.method.padEnd(4)} ${status}  ${req.url}`);
}
