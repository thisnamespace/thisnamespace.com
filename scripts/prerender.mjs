/* global console */
// Turns the pages into HTML files after `vite build`, and writes the web server's config.
//   dist/index.html          the home page
//   dist/<slug>.html         one per project page, such as /retro-ledger, the homepage of
//                            the Retro Ledger extension's listings
//   dist/404.html            served by `serve` for any address that does not exist
//   serve.build.json         serve.config.json plus a Content-Security-Policy made for this build
//   dist/_headers            the same headers, for a static host that has no `serve` to read them
//   dist/_redirects          the same redirects, for a static host
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { headersFile, redirectsFile } from './static-host.mjs';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const serverEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const { render, preloadFonts, pageMeta } = await import(pathToFileURL(serverEntry).href);
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const EMPTY_ROOT = '<div id="root"></div>';
if (!template.includes(EMPTY_ROOT)) {
  throw new Error(`index.html must contain ${EMPTY_ROOT} for the pages to be inserted into.`);
}

// Put the stylesheet in the page itself. It is about 5 kB compressed, and inlining it
// saves the round trip that would otherwise hold up the first paint.
const stylesheetTag = template.match(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/);
if (!stylesheetTag) {
  throw new Error('Could not find the stylesheet link in index.html.');
}
const css = await readFile(path.join(dist, stylesheetTag[1]), 'utf8');
const inlineStyles = `<style>${css}</style>`;

const preloads = preloadFonts
  .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ');

// The template's title, description and address are the home page's.
const SITE = 'https://thisnamespace.com/';
const homeTitle = template.match(/<title>(.*?)<\/title>/s)[1];
const homeDescription = template.match(/<meta name="description" content="([^"]*)"/)[1];
const attribute = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

// Cuts the home page's JSON-LD block, from its comment to the end of its script tag,
// with the blank space in front of it. Searching for the two ends keeps it linear.
const STRUCTURED_DATA = '<!-- Structured Data (JSON-LD) -->';
const withoutStructuredData = (html) => {
  const start = html.indexOf(STRUCTURED_DATA);
  const end = start === -1 ? -1 : html.indexOf('</script>', start);
  if (end === -1) return html;
  return html.slice(0, start).trimEnd() + html.slice(end + '</script>'.length);
};

const build = (page, { title, description, path: pagePath, noindex = false } = {}) => {
  let html = template
    .replace(stylesheetTag[0], () => inlineStyles)
    .replace(EMPTY_ROOT, () => `<div id="root" data-page="${page}">${render(page)}</div>`)
    .replace('</title>', `</title>\n    ${preloads}`);
  if (title) {
    html = html.replace(/<title>.*?<\/title>/s, `<title>${attribute(title)}</title>`);
  }
  if (pagePath) {
    // Its own title, description and address in the meta tags, and none of the home
    // page's structured data, which describes Michael's profile page.
    html = html
      .replaceAll(`content="${homeTitle}"`, `content="${attribute(title)}"`)
      .replaceAll(`content="${homeDescription}"`, `content="${attribute(description)}"`)
      .replace(
        `<link rel="canonical" href="${SITE}"`,
        `<link rel="canonical" href="${SITE}${pagePath.slice(1)}"`
      )
      .replaceAll(`content="${SITE}"`, `content="${SITE}${pagePath.slice(1)}"`);
    html = withoutStructuredData(html);
  }
  if (noindex) {
    html = html.replace('content="index, follow"', 'content="noindex"');
  }
  return html;
};

const pages = {
  'index.html': build('home'),
  ...Object.fromEntries(
    Object.entries(pageMeta).map(([slug, meta]) => [`${slug}.html`, build(slug, meta)])
  ),
  '404.html': build('not-found', { title: 'Page not found | Michael Day', noindex: true }),
};
await Promise.all(
  Object.entries(pages).map(([file, html]) => writeFile(path.join(dist, file), html))
);
await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true });

// The policy only lets the browser run scripts that are in this build. Inline scripts are
// allowed by the hash of their exact text, so a change to one changes the policy with it.
// Data blocks such as JSON-LD are never run, so they need no entry.
const inlineScriptHashes = new Set();
for (const html of Object.values(pages)) {
  for (const [, attributes, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attributes) || /type="application\/(ld\+)?json"/.test(attributes)) continue;
    inlineScriptHashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}

// static.cloudflareinsights.com and cloudflareinsights.com are Cloudflare Web Analytics.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' ${[...inlineScriptHashes].join(' ')} https://static.cloudflareinsights.com`,
  // Inline styles: the stylesheet is put in the page, and list items carry a --i variable.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ');

const serveConfig = JSON.parse(await readFile(path.join(root, 'serve.config.json'), 'utf8'));
const everyResponse = serveConfig.headers.find((rule) => rule.source === '**');
if (!everyResponse) {
  throw new Error('serve.config.json needs a headers rule with source "**".');
}
everyResponse.headers.push({ key: 'Content-Security-Policy', value: contentSecurityPolicy });
await writeFile(path.join(root, 'serve.build.json'), `${JSON.stringify(serveConfig, null, 2)}\n`);

// A static host reads clean addresses (/humanise, not /humanise.html) from vercel.json, and
// headers and redirects from two files in dist/. All three must say what `serve` is told.
const vercel = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
for (const key of ['cleanUrls', 'trailingSlash']) {
  if (serveConfig[key] !== vercel[key]) {
    throw new Error(`serve.config.json and vercel.json must have the same ${key}.`);
  }
}
const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => path.relative(dist, path.join(entry.parentPath, entry.name)))
  .map((file) => `/${file.split(path.sep).join('/')}`)
  .filter((file) => file !== '/_headers' && file !== '/_redirects');
await writeFile(path.join(dist, '_headers'), headersFile(serveConfig, files));
await writeFile(path.join(dist, '_redirects'), redirectsFile(serveConfig));

console.log(
  `Pre-built ${Object.keys(pages)
    .map((file) => `dist/${file}`)
    .join(', ')}, and wrote serve.build.json, dist/_headers and dist/_redirects`
);
