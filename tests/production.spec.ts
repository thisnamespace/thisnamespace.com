import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

// Tests for what only the built site has: the pre-built pages and the headers its server
// sends. playwright.config.ts runs this file only against the production build.

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = path.join(ROOT, 'dist');

/** The address a file in dist/ is reached at: index.html is "/" and humanise.html is "/humanise". */
const addressFor = (file: string) => (file === '/index.html' ? '/' : file.replace(/\.html$/, ''));

/**
 * Reads dist/_headers the way Railway does: the first block whose address matches is used
 * and no other, and an address ending in * matches anything that starts with the part
 * before it.
 */
function headerRules(text: string) {
  const rules: { address: string; headers: Map<string, string> }[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    if (!line.startsWith(' ')) {
      rules.push({ address: line.trim(), headers: new Map() });
    } else {
      const colon = line.indexOf(':');
      rules
        .at(-1)
        ?.headers.set(line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim());
    }
  }
  return (file: string) =>
    rules.find(({ address }) =>
      address.endsWith('*') ? file.startsWith(address.slice(0, -1)) : address === file
    )?.headers ?? new Map<string, string>();
}

/** Each project's page: its name under "Things I’ve built", and its address. */
const PROJECT_PAGES = [
  { name: 'ScrollObserver', path: '/scrollobserver' },
  { name: 'Inglenook', path: '/inglenook' },
  { name: 'Humanise', path: '/humanise' },
  { name: 'Retro Ledger', path: '/retro-ledger' },
  { name: 'Factory', path: '/factory' },
];

test.describe('Pre-built HTML', () => {
  test('the page is readable with JavaScript switched off', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    const response = await page.goto('/');

    expect(await response?.text()).toContain('data-page="home"');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      /^Engineering leader\. \d+ years building software\.$/
    );
    await expect(page.getByTestId('interest-list').getByRole('listitem')).toHaveCount(6);
    await expect(page.getByTestId('brand-list').getByRole('listitem')).toHaveCount(10);
    await context.close();
  });

  test('a missing page answers with a 404 status and the not-found page', async ({ page }) => {
    const response = await page.goto('/no-such-page');

    expect(response?.status()).toBe(404);
    expect(await response?.text()).toContain('data-page="not-found"');
    await expect(page).toHaveTitle('Page not found | Michael Day');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('this.page is undefined');
  });
});

test.describe('Project pages', () => {
  for (const { name, path } of PROJECT_PAGES) {
    test(`${path} is pre-built with its own title, address and description`, async ({ page }) => {
      const response = await page.goto(path);

      expect(response?.status()).toBe(200);
      expect(await response?.text()).toContain(`data-page="${path.slice(1)}"`);
      await expect(page).toHaveTitle(new RegExp(`^${name}: `));
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://thisnamespace.com${path}`
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        `https://thisnamespace.com${path}`
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        new RegExp(`^${name} `)
      );
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    });
  }
});

test.describe('Security headers', () => {
  test('every page is sent with a content policy and the standard protections', async ({
    page,
  }) => {
    const response = await page.goto('/');

    const headers = response?.headers() ?? {};
    const policy = headers['content-security-policy'] ?? '';
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toMatch(/script-src 'self' 'sha256-[^']+'/);
    expect(policy).not.toContain("script-src 'self' 'unsafe-inline'");
    expect(headers['strict-transport-security']).toContain('max-age=');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');

    const product = await page.goto('/retro-ledger');
    expect(product?.headers()['content-security-policy']).toBe(policy);
  });

  test('the server config is not readable from outside', async ({ request }) => {
    expect((await request.get('/serve.json')).status()).toBe(404);
    expect((await request.get('/serve.build.json')).status()).toBe(404);
  });
});

// A static host has no `serve`, so it reads the headers and redirects from two files the
// build writes into dist/. These tests hold those files to what the server does.
test.describe('Static host files', () => {
  test('dist/_headers gives every file the headers the server sends', async ({ request }) => {
    const headersFor = headerRules(readFileSync(path.join(DIST, '_headers'), 'utf8'));
    const config = JSON.parse(readFileSync(path.join(ROOT, 'serve.build.json'), 'utf8'));
    // Every header the server's config names is compared, including one _headers left out.
    const names = new Set<string>(
      config.headers.flatMap((rule: { headers: { key: string }[] }) =>
        rule.headers.map(({ key }) => key.toLowerCase())
      )
    );
    const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(DIST, path.join(entry.parentPath, entry.name)))
      .map((file) => `/${file.split(path.sep).join('/')}`)
      .filter((file) => file !== '/_headers' && file !== '/_redirects');
    expect(files).toContain('/index.html');

    for (const file of files) {
      const response = await request.get(addressFor(file));
      expect(response.ok(), `${file} is served`).toBe(true);
      const sent = response.headers();
      const wanted = headersFor(file);
      for (const name of names) {
        expect(sent[name], `${name} for ${file}`).toBe(wanted.get(name));
      }
    }
  });

  test('dist/_redirects lists every redirect the server makes', async ({ request }) => {
    const config = JSON.parse(readFileSync(path.join(ROOT, 'serve.config.json'), 'utf8'));
    const lines = readFileSync(path.join(DIST, '_redirects'), 'utf8').split('\n').filter(Boolean);
    expect(lines, 'one line per redirect in serve.config.json').toHaveLength(
      config.redirects.length
    );

    for (const line of lines) {
      const [from, to, status] = line.split(' ');
      const response = await request.get(from.replace(/:\w+/g, 'example'), { maxRedirects: 0 });
      expect(response.status(), line).toBe(Number(status));
      expect(response.headers().location, line).toBe(to);
    }
  });
});
