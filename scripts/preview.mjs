/** Serves build/client the way the .htaccess does: clean addresses, caching, gzip, real 404s. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";

const root = path.resolve("build/client");
const port = Number(process.env.PORT ?? 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".data": "text/x-script", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json" };
const isFile = (p) => fs.statSync(p, { throwIfNoEntry: false })?.isFile();
const zipped = new Map();

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const name = decodeURIComponent(url.pathname);
  const full = path.join(root, name);
  if (!full.startsWith(root)) return res.writeHead(403).end();
  if (name !== "/" && name.endsWith("/") && isFile(path.join(full, "index.html"))) return res.writeHead(301, { Location: name.slice(0, -1) + url.search }).end();
  let file = isFile(full) ? full : path.join(full, "index.html");
  let status = 200;
  if (!isFile(file)) { file = path.join(root, "404.html"); status = 404; }
  const ext = path.extname(file);
  const cache = /-[\w-]{8}\.(js|css)$/.test(file) ? "public, max-age=31536000, immutable" : /\.(woff2|avif|webp|svg|png|ico)$/.test(file) ? "public, max-age=2592000" : "public, max-age=0, must-revalidate";
  const head = { "Content-Type": types[ext] ?? "application/octet-stream", "Cache-Control": cache };
  const key = file + fs.statSync(file).mtimeMs; // a rebuild is picked up at once
  let body = zipped.get(key);
  const zip = /html|js|css|json|svg|xml|txt|data|manifest/.test(ext) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  if (!zip) body = fs.readFileSync(file);
  else { head["Content-Encoding"] = "gzip"; if (!body) zipped.set(key, (body = zlib.gzipSync(fs.readFileSync(file)))); }
  head["Content-Length"] = body.length;
  res.writeHead(status, head).end(req.method === "HEAD" ? undefined : body);
}).listen(port, () => console.log(`Preview of the finished site: http://localhost:${port}`));
