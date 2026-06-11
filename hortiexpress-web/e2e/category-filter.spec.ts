import { expect, test } from '@playwright/test';

// User Story 2 — Filter Products by Category (Acceptance Scenarios 1–2)
test.describe('US2: filter products by category', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('selecting a category filters the grid with exactly one active tab', async ({ page }) => {
    await page.locator('.cat-tab', { hasText: 'Frutas' }).click();

    const activeTabs = page.locator('.cat-tab.active');
    await expect(activeTabs).toHaveCount(1);
    await expect(activeTabs).toHaveText(/Frutas/);

    const cards = page.locator('app-product-card');
    await expect(cards).toHaveCount(3);
    await expect(cards.filter({ hasText: 'Morango' })).toHaveCount(1);
    await expect(cards.filter({ hasText: 'Tomate italiano' })).toHaveCount(0);

    // Switching again keeps a single active tab and re-filters
    await page.locator('.cat-tab', { hasText: 'Legumes' }).click();
    await expect(page.locator('.cat-tab.active')).toHaveCount(1);
    await expect(page.locator('app-product-card').filter({ hasText: 'Cenoura' })).toHaveCount(1);
  });

  test('selecting an empty category shows the "no products found" message', async ({ page }) => {
    await page.locator('.cat-tab', { hasText: 'Padaria' }).click();

    await expect(page.locator('app-product-card')).toHaveCount(0);
    await expect(page.locator('.no-products')).toHaveText(
      'Nenhum produto encontrado nesta categoria.',
    );
  });
});
