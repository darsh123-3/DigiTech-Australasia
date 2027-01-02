/** Runs after the build: 404 page, sitemap, robots.txt and the cPanel .htaccess. */
import fs from "node:fs/promises";
import path from "node:path";

const out = "build/client";
const brand = await fs.readFile("src/config/brand.ts", "utf8");
const domain = brand.match(/domain:\s*"([^"]+)"/)?.[1];
if (!domain) throw new Error("No domain found in src/config/brand.ts");
const site = `https://${domain}`;

async function* pages(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* pages(p);
    else if (e.name === "index.html") yield p;
  }
}

// Apache serves this file at whatever address was asked for, so it must stand alone:
// scripts are removed (except the one that picks light or dark), and the lists in the footer (which need them to open on a phone) are shown open.
let missing = await fs.readFile(`${out}/404/index.html`, "utf8");
missing = missing
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (s) => (s.includes("prefers-color-scheme") ? s : ""))
  .replace(/<button[^>]*role="switch"[\s\S]*?<\/button>/, "")
  .replace(/<link[^>]+rel="modulepreload"[^>]*>/g, "")
  .replace(/<link[^>]+rel="canonical"[^>]*>/g, "")
  .replace(/<button[^>]*class="foot-toggle[^>]*>([\s\S]*?)<svg[\s\S]*?<\/button>/g, '<span class="foot-toggle sm:!hidden">$1</span>')
  .replaceAll('class="foot-list', 'class="foot-list is-open');
if (/<button[^>]*foot-toggle/.test(missing) || !missing.includes("foot-list is-open")) throw new Error("404.html: the footer lists need scripts");
if (missing.split("<script").length !== 2 || missing.includes('role="switch"')) throw new Error("404.html: unexpected scripts");
await fs.writeFile(`${out}/404.html`, missing);
await fs.rm(`${out}/404`, { recursive: true });
await fs.rm(`${out}/__spa-fallback.html`, { force: true });

// Every PDF the pages offer must be there, and every product and type must have one.
const pdfs = JSON.parse(await fs.readFile("src/data/downloads.generated.json", "utf8"));
const listed = [...Object.values(pdfs.products), ...Object.values(pdfs.categories), ...Object.values(pdfs.full ?? {})];
for (const { file } of listed) await fs.access(`${out}/downloads/${file}`).catch(() => { throw new Error(`downloads/${file} is missing. Run npm run pdfs`); });
const products = (await fs.readdir(`${out}/products`, { withFileTypes: true })).filter((e) => e.isDirectory() && e.name !== "sizes").map((e) => e.name);
const without = products.filter((slug) => !pdfs.products[slug]);
if (without.length) console.warn(`postbuild: no PDF yet for ${without.length} products. Run npm run pdfs`);

const urls = [];
for await (const file of pages(out)) {
  const url = `/${path.relative(out, path.dirname(file)).replaceAll("\\", "/")}`;
  urls.push(url === "/." ? "/" : url);
}
urls.sort();
await fs.writeFile(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site}${u === "/" ? "/" : u}</loc></url>`).join("\n")}\n</urlset>\n`);
await fs.writeFile(`${out}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);

await fs.writeFile(`${out}/.htaccess`, `# ${domain}: static site on Apache (cPanel)
Options -Indexes -MultiViews
DirectorySlash Off
ErrorDocument 404 /404.html
AddDefaultCharset utf-8

<IfModule mod_mime.c>
  AddType image/avif .avif
  AddType image/webp .webp
  AddType font/woff2 .woff2
  AddType application/manifest+json .webmanifest
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Leave cPanel's certificate checks alone.
  RewriteRule ^\\.well-known/ - [L]

  # One address for every page: https, no www, no trailing slash, no index.html.
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !=https
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
  RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
  RewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]
  RewriteCond %{THE_REQUEST} \\s/+(.*?/)?index\\.html[\\s?] [NC]
  RewriteRule ^ /%1 [R=301,L]
  RewriteCond %{REQUEST_URI} ^/(.+)/$
  RewriteCond %{DOCUMENT_ROOT}/%1/index.html -f
  RewriteRule ^ /%1 [R=301,L]

  # /products/crane-scales is served from products/crane-scales/index.html
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{DOCUMENT_ROOT}%{REQUEST_URI}/index.html -f
  RewriteRule ^(.+)$ /$1/index.html [L]
</IfModule>

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set Cache-Control "public, max-age=0, must-revalidate"
  # Code files carry a hash in their name, so they never change.
  <FilesMatch "-[A-Za-z0-9_-]{8}\\.(js|css)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(woff2|avif|webp|svg|png|ico)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json image/svg+xml application/xml text/plain application/manifest+json
</IfModule>
<IfModule mod_brotli.c>
  AddOutputFilterByType BROTLI_COMPRESS text/html text/css text/javascript application/javascript application/json image/svg+xml application/xml
</IfModule>
`);
console.log(`postbuild: ${urls.length} pages in the sitemap, ${listed.length} PDFs, 404.html and .htaccess written`);
