import { test, expect } from '@playwright/test';

// Tests for what only the built site has: the pre-built pages and the headers its server
// sends. playwright.config.ts runs this file only against the production build.

/** Each project's page: its name under "Things I’ve built", and its address. */
const PROJECT_PAGES = [
  { name: 'ScrollObserver', path: '/scrollobserver' },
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
      'Fast, clear products. AI adopted on purpose.'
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
