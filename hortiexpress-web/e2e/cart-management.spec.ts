import { expect, test } from '@playwright/test';

// Feature 002 / User Story 1 — Manage the Shopping Cart (Acceptance Scenarios 1–4)
test.describe('US1: manage the shopping cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Adicionar Morango').click(); // R$ 8,90 / bandeja 300g
    await page.getByLabel('Adicionar Cenoura').click(); // R$ 3,50 / kg
    await page.getByLabel('Carrinho').click();
    await expect(page).toHaveURL('/carrinho');
  });

  test('shows every added product as a line with name, quantity and subtotal, plus the order total', async ({
    page,
  }) => {
    const lines = page.locator('app-cart-line-item');
    await expect(lines).toHaveCount(2);

    const morango = lines.filter({ hasText: 'Morango' });
    await expect(morango.locator('.cline-name')).toHaveText('Morango');
    await expect(morango.locator('.cline-quantity-value')).toHaveText('1');
    await expect(morango.locator('.cline-subtotal')).toHaveText(/R\$\s*8,90/);

    const cenoura = lines.filter({ hasText: 'Cenoura' });
    await expect(cenoura.locator('.cline-name')).toHaveText('Cenoura');
    await expect(cenoura.locator('.cline-quantity-value')).toHaveText('1');
    await expect(cenoura.locator('.cline-subtotal')).toHaveText(/R\$\s*3,50/);

    await expect(page.locator('.cart-summary-total')).toHaveText(/R\$\s*12,40/);
    await expect(page.getByRole('link', { name: 'Finalizar compra' })).toBeVisible();
  });

  test('"+" and "−" update the line subtotal, the order total and the navbar badge', async ({
    page,
  }) => {
    const morango = page.locator('app-cart-line-item').filter({ hasText: 'Morango' });
    const badge = page.locator('app-navbar .cart-badge');

    await page.getByLabel('Aumentar quantidade de Morango').click();
    await expect(morango.locator('.cline-quantity-value')).toHaveText('2');
    await expect(morango.locator('.cline-subtotal')).toHaveText(/R\$\s*17,80/);
    await expect(page.locator('.cart-summary-total')).toHaveText(/R\$\s*21,30/);
    await expect(badge).toHaveText('3');

    await page.getByLabel('Diminuir quantidade de Morango').click();
    await expect(morango.locator('.cline-quantity-value')).toHaveText('1');
    await expect(morango.locator('.cline-subtotal')).toHaveText(/R\$\s*8,90/);
    await expect(page.locator('.cart-summary-total')).toHaveText(/R\$\s*12,40/);
    await expect(badge).toHaveText('2');
  });

  test('decreasing a quantity-1 line removes the item entirely', async ({ page }) => {
    await page.getByLabel('Diminuir quantidade de Cenoura').click();

    await expect(page.locator('app-cart-line-item')).toHaveCount(1);
    await expect(page.locator('app-cart-line-item').filter({ hasText: 'Cenoura' })).toHaveCount(0);
    await expect(page.locator('.cart-summary-total')).toHaveText(/R\$\s*8,90/);
    await expect(page.locator('app-navbar .cart-badge')).toHaveText('1');
  });

  test('removing every item shows the empty state without a checkout action', async ({ page }) => {
    await page.getByLabel('Remover Morango').click();
    await page.getByLabel('Remover Cenoura').click();

    await expect(page.locator('app-cart-line-item')).toHaveCount(0);
    await expect(page.locator('.cart-empty-message')).toContainText('Seu carrinho está vazio');
    await expect(page.getByRole('link', { name: 'Voltar ao catálogo' })).toBeVisible();
    await expect(page.locator('app-navbar .cart-badge')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Finalizar compra' })).toHaveCount(0);
  });
});
