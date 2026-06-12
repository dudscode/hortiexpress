import { expect, test } from '@playwright/test';

// User Story 3 — Search Products by Name (Acceptance Scenarios 1–3)
test.describe('US3: search products by name', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  function searchInput(page: import('@playwright/test').Page) {
    return page.locator('app-navbar .nav-search input');
  }

  test('typing a term filters the grid by name ignoring case and accents', async ({ page }) => {
    // "brocolis" (no accent, lowercase) must match "Brócolis"
    await searchInput(page).fill('brocolis');

    const cards = page.locator('app-product-card');
    await expect(cards).toHaveCount(1);
    await expect(cards.locator('.pcard-name')).toHaveText('Brócolis');

    // Accent/case variants of the same term return identical results (SC-010)
    await searchInput(page).fill('BRÓCOLIS');
    await expect(cards).toHaveCount(1);
    await expect(cards.locator('.pcard-name')).toHaveText('Brócolis');
  });

  test('with a category selected, the term shows only the intersection', async ({ page }) => {
    await page.locator('.cat-tab', { hasText: 'Frutas' }).click();
    await expect(page.locator('app-product-card')).toHaveCount(3);

    await searchInput(page).fill('morango');

    const cards = page.locator('app-product-card');
    await expect(cards).toHaveCount(1);
    await expect(cards.locator('.pcard-name')).toHaveText('Morango');

    // "Cenoura" exists in the catalog but not in "Frutas": no intersection
    await searchInput(page).fill('cenoura');
    await expect(page.locator('app-product-card')).toHaveCount(0);
    await expect(page.locator('.no-products')).toHaveText(
      'Nenhum produto encontrado nesta categoria.',
    );
  });

  test('clearing the term restores the selected category view', async ({ page }) => {
    await page.locator('.cat-tab', { hasText: 'Legumes' }).click();

    await searchInput(page).fill('cenoura');
    await expect(page.locator('app-product-card')).toHaveCount(1);

    await searchInput(page).fill('');
    const cards = page.locator('app-product-card');
    await expect(cards).toHaveCount(3);
    await expect(cards.filter({ hasText: 'Brócolis' })).toHaveCount(1);
    await expect(cards.filter({ hasText: 'Tomate italiano' })).toHaveCount(1);
    await expect(cards.filter({ hasText: 'Cenoura' })).toHaveCount(1);
  });

  test('a term with no matches shows the existing empty state', async ({ page }) => {
    await searchInput(page).fill('abacaxi');

    await expect(page.locator('app-product-card')).toHaveCount(0);
    await expect(page.locator('.no-products')).toHaveText(
      'Nenhum produto encontrado nesta categoria.',
    );
  });
});
