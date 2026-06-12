import { expect, test } from '@playwright/test';

// User Story 1 — Browse the Storefront Catalog (Acceptance Scenarios 1–2)
test.describe('US1: browse the storefront catalog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows navbar, hero, category bar, promo strip and footer on load', async ({ page }) => {
    await expect(page.locator('app-navbar .nav-logo-text')).toHaveText('HortiExpress');
    await expect(page.locator('app-navbar .nav-search input')).toHaveAttribute(
      'placeholder',
      'Buscar produtos...',
    );
    await expect(page.locator('app-navbar .nav-search input')).toBeEditable();

    await expect(page.locator('app-hero .hero-title')).toHaveText(
      'Fresquinho direto do produtor para sua mesa',
    );

    const tabs = page.locator('app-category-tabs .cat-tab');
    await expect(tabs).toHaveCount(7);
    await expect(page.locator('app-category-tabs .cat-tab.active')).toHaveText(/Todos/);

    await expect(page.locator('app-promo-strip .promo-code')).toHaveText('HORTI10');
    await expect(page.locator('app-footer .footer-links a')).toHaveCount(3);
  });

  test('shows the populated "Destaques do dia" grid with product details', async ({ page }) => {
    await expect(page.locator('app-product-grid .section-title')).toHaveText('Destaques do dia');

    const cards = page.locator('app-product-card');
    await expect(cards).toHaveCount(9);

    const morango = cards.filter({ hasText: 'Morango' }).first();
    await expect(morango.locator('.pcard-name')).toHaveText('Morango');
    const morangoImage = morango.locator('.pcard-image');
    await expect(morangoImage).toBeVisible();
    await expect(morangoImage).toHaveAttribute('src', 'assets/products/morango.jpg');
    await expect(morangoImage).toHaveAttribute('alt', 'Morango');
    await expect(morango.locator('.pcard-unit')).toHaveText('bandeja 300g');
    await expect(morango.locator('app-price-tag')).toContainText(/R\$\s*8,90/);
    await expect(morango.locator('app-badge')).toHaveText('Oferta');

    const mirtilo = cards.filter({ hasText: 'Mirtilo' }).first();
    await expect(mirtilo.locator('app-badge')).toHaveText('Novidade');

    const banana = cards.filter({ hasText: 'Banana prata' }).first();
    await expect(banana.locator('app-badge')).toHaveCount(0);
  });

  test('renders all product cards with a uniform minimum size', async ({ page }) => {
    const heights = await page
      .locator('app-product-card .pcard')
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().height));

    expect(heights.length).toBeGreaterThan(0);
    for (const height of heights) {
      expect(height).toBeGreaterThanOrEqual(190);
    }

    // Cards with and without a badge must end up the same height
    const uniqueHeights = new Set(heights.map((h) => Math.round(h)));
    expect(uniqueHeights.size).toBe(1);
  });
});
