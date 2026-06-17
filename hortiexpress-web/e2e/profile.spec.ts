import { expect, test } from '@playwright/test';

// Feature 002 / User Story 4 — Edit the Customer Profile (Acceptance Scenarios 1–3)
test.describe('US4: editable customer profile', () => {
  test('opens the profile from the navbar account control with every field pre-filled', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByLabel('Conta').click();
    await expect(page).toHaveURL('/perfil');

    await expect(page.getByLabel('Nome completo')).toHaveValue('Maria Oliveira');
    await expect(page.getByLabel('E-mail')).toHaveValue('maria.oliveira@example.com');
    await expect(page.getByLabel('Telefone')).toHaveValue('(11) 98765-4321');
    await expect(page.getByLabel('Endereço')).toHaveValue('Avenida Paulista, 1578');
    await expect(page.getByLabel('Cidade')).toHaveValue('São Paulo');
    await expect(page.getByLabel('CEP')).toHaveValue('01310-100');
  });

  test('saves edited data with confirmation and shows it in the checkout delivery section', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByLabel('Conta').click();

    await page.getByLabel('Nome completo').fill('Ana Souza');
    await page.getByLabel('E-mail').fill('ana.souza@example.com');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();

    // Success confirmation (US4 scenario 2)
    await expect(page.getByText('Dados atualizados')).toBeVisible();

    // Client-side navigation keeps the in-memory state: home -> cart -> checkout
    await page.locator('.nav-logo').click();
    await expect(page).toHaveURL('/');
    await page.getByLabel('Adicionar Morango').click();
    await page.getByLabel('Carrinho').click();
    await page.getByRole('link', { name: 'Finalizar compra' }).click();
    await expect(page).toHaveURL('/checkout');

    // The saved profile is the delivery information shown at checkout (FR-020)
    const delivery = page.locator('.checkout-delivery');
    await expect(delivery).toContainText('Ana Souza');
    await expect(delivery).toContainText('ana.souza@example.com');
  });

  test('blocks saving an invalid e-mail with a field error and keeps the profile unchanged', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByLabel('Conta').click();

    await page.getByLabel('E-mail').fill('maria.oliveira');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();

    // Field-specific error, no success feedback (US4 scenario 3)
    await expect(
      page.getByText('E-mail inválido. Use o formato nome@dominio.com.'),
    ).toBeVisible();
    await expect(page.getByText('Dados atualizados')).toHaveCount(0);

    // Nothing was saved: reopening the profile restores the stored e-mail
    await page.locator('.nav-logo').click();
    await page.getByLabel('Conta').click();
    await expect(page.getByLabel('E-mail')).toHaveValue('maria.oliveira@example.com');
  });
});

// Feature 003 — Sales history section on the profile page
test.describe('US1: sales history on the profile page', () => {
  test('shows the "Minhas vendas" table with header and 60 rows', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Conta').click();

    const section = page.locator('section.sales-history');
    await expect(section.locator('h2')).toHaveText('Minhas vendas');
    await expect(section.locator('thead th')).toHaveText([
      'Produto',
      'Quantidade',
      'Preço unitário',
      'Total',
      'Data da venda',
    ]);
    await expect(section.locator('tbody tr')).toHaveCount(60);
  });

  test('keeps the sales table usable without horizontal page overflow at 375px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await page.getByLabel('Conta').click();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);

    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    await expect(page.locator('section.sales-history tbody tr')).toHaveCount(60);
  });
});
