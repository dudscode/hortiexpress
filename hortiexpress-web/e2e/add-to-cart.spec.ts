import { expect, test } from '@playwright/test';

// User Story 3 — Add Products to Cart (Acceptance Scenarios 1–2)
test.describe('US3: add products to cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('hides the cart badge when the cart is empty', async ({ page }) => {
    await expect(page.locator('app-navbar .nav-cart')).toBeVisible();
    await expect(page.locator('app-navbar .cart-badge')).toHaveCount(0);
  });

  test('clicking "Adicionar" increments the visible cart item count', async ({ page }) => {
    await page.getByLabel('Adicionar Morango').click();

    const badge = page.locator('app-navbar .cart-badge');
    await expect(badge).toHaveText('1');

    await page.getByLabel('Adicionar Morango').click();
    await expect(badge).toHaveText('2');

    await page.getByLabel('Adicionar Cenoura').click();
    await expect(badge).toHaveText('3');
  });
});
