import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// axe-core's rules for WCAG 2.0, 2.1 and 2.2 at levels A and AA, plus its best-practice rules.
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const PROJECT_PAGES = ['/factory', '/retro-ledger', '/inglenook', '/humanise', '/scrollobserver'];

type Rgb = [number, number, number];

/** WCAG contrast ratio between two colours. */
const contrast = (a: Rgb, b: Rgb): number => {
  const luminance = (rgb: Rgb) => {
    const [r, g, b2] = rgb.map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const PAGES = [
  { name: 'home page', path: '/' },
  { name: 'Retro Ledger page', path: '/retro-ledger' },
  { name: 'Inglenook page', path: '/inglenook' },
  { name: 'Humanise page', path: '/humanise' },
  { name: 'ScrollObserver page', path: '/scrollobserver' },
  { name: 'Factory page', path: '/factory' },
  { name: 'not-found page', path: '/no-such-page' },
];

test.describe('Accessibility', () => {
  for (const { name, path } of PAGES) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`${name} has no detectable issues in ${scheme} mode`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto(path);

        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();

        expect(results.violations).toEqual([]);
      });
    }
  }

  // The first scan only sees the page as it loads. These open the parts that change it.
  for (const scheme of ['light', 'dark'] as const) {
    test(`the home page has no detectable issues with a loop stage open in ${scheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto('/');
      await page.getByTestId('loop-stage-design').click();
      await expect(page.getByTestId('loop-stage-design')).toHaveAttribute('aria-expanded', 'true');

      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();

      expect(results.violations).toEqual([]);
    });

    test(`the shortcuts list has no detectable issues when switched off in ${scheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto('/');
      await expect(page.locator('body')).toHaveAttribute('data-shortcuts', 'on');
      await page.keyboard.press('?');
      const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
      await dialog.getByLabel('Use single-key shortcuts').uncheck();
      await expect(page.locator('body')).toHaveAttribute('data-shortcuts', 'off');

      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();

      expect(results.violations).toEqual([]);
    });
  }

  test('dimmed loop stages keep 4.5:1 contrast against the panel', async ({ page }) => {
    // axe cannot work out the panel's background (the braces are pseudo-elements), so this
    // blends the dimmed text colour with the panel colour and checks the ratio itself.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByTestId('loop-stage-design').click();

    const measure = () =>
      page.evaluate(() => {
        const channels = (colour: string) =>
          (colour.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as [number, number, number];
        const panel = document.querySelector<HTMLElement>('[data-testid="delivery-loop"]')!;
        const background = channels(getComputedStyle(panel).backgroundColor);
        const dimmed = panel.querySelectorAll<HTMLElement>(
          '.loop__stage:not(.is-active) .loop__change, .loop__stage:not(.is-active) .loop__name'
        );
        return [...dimmed].map((element) => {
          let opacity = 1;
          for (let node: HTMLElement | null = element; node && node !== panel;) {
            opacity *= Number(getComputedStyle(node).opacity);
            node = node.parentElement;
          }
          const text = channels(getComputedStyle(element).color);
          return {
            text: text.map((value, index) => value * opacity + background[index] * (1 - opacity)),
            background,
          };
        });
      });

    // The dimming fades in, so let the transitions finish before reading the colours.
    await expect(page.getByTestId('delivery-loop')).toHaveClass(/has-active/);
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished))
    );

    const samples = await measure();
    expect(samples.length).toBeGreaterThan(0);
    for (const sample of samples) {
      expect(contrast(sample.text as Rgb, sample.background as Rgb)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('every page links to every project page from the footer', async ({ page }) => {
    // With the links on the home page, that is two ways to reach each project page (WCAG 2.4.5).
    for (const { path } of PAGES) {
      await page.goto(path);
      const links = page.getByTestId('footer-projects').getByRole('link');
      const hrefs = await links.evaluateAll((items) => items.map((a) => a.getAttribute('href')));
      expect(hrefs).toEqual(PROJECT_PAGES);
    }
  });

  test('the keyboard shortcuts button stays at 400% zoom on a desktop', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Touch-only devices have no keys, so the button is hidden there.');
    // 1280px zoomed to 400% leaves a 320px-wide page.
    await page.setViewportSize({ width: 320, height: 256 });
    await page.goto('/');

    await expect(page.getByTestId('open-shortcuts')).toBeVisible();
  });

  test('each page has exactly one h1', async ({ page }) => {
    for (const { path } of PAGES) {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
    }
  });

  test('the skip link is the first focusable element and targets the main content', async ({
    page,
  }) => {
    await page.goto('/');
    // Headless runs can leave the page unfocused when many tests start at once.
    await page.bringToFront();
    await page.keyboard.press('Tab');

    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    await expect(page.locator('#main-content')).toHaveCount(1);
  });

  test('the main nav can be used with the keyboard alone', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await page
      .getByRole('navigation', { name: 'Main', exact: true })
      .getByRole('link', { name: 'Journey' })
      .focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/#journey$/);
    await expect(page.locator('#journey')).toBeInViewport();
  });

  test('the mobile menu opens, traps nothing, and closes with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');

    await page.getByTestId('menu-button').click();
    const mobileNav = page.getByRole('navigation', { name: 'Main, mobile' });
    await expect(mobileNav).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(mobileNav).toBeHidden();
  });

  test('interactive targets in the header are at least 44px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');

    for (const id of ['theme-button', 'menu-button']) {
      const box = await page.getByTestId(id).boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(44);
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
  });
});
