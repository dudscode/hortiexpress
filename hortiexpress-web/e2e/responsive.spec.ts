import { expect, test } from '@playwright/test';

// FR-010 / SC-007 — layout adapts from 360px to 1440px with no overlapping or
// cut-off content (quickstart.md §9 verification, T041)
const WIDTHS = [360, 640, 768, 1440] as const;

for (const width of WIDTHS) {
  test(`renders without horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');

    await expect(page.locator('app-product-card').first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('hides the navbar search below 640px and shows it above', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto('/');
  await expect(page.locator('app-navbar .nav-search')).toBeHidden();

  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(page.locator('app-navbar .nav-search')).toBeVisible();
});

test('stacks the hero below 768px', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 800 });
  await page.goto('/');

  const direction = await page
    .locator('app-hero .hero')
    .evaluate((el) => getComputedStyle(el).flexDirection);
  expect(direction).toBe('column');
});

test('stacks the promo strip and footer below 640px', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto('/');

  const promoDirection = await page
    .locator('app-promo-strip .promo-strip')
    .evaluate((el) => getComputedStyle(el).flexDirection);
  expect(promoDirection).toBe('column');

  const footerDirection = await page
    .locator('app-footer .footer-bar')
    .evaluate((el) => getComputedStyle(el).flexDirection);
  expect(footerDirection).toBe('column');
});
