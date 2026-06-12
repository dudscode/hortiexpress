import { expect, test } from '@playwright/test';

// Feature 002 / User Story 2 — Finalize Payment (Acceptance Scenarios 1–5)
test.describe('US2: finalize payment at checkout', () => {
  test('completes a Pix payment: summary, processing indicator, confirmation and emptied cart', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByLabel('Adicionar Morango').click(); // R$ 8,90
    await page.getByLabel('Adicionar Cenoura').click(); // R$ 3,50
    await page.getByLabel('Carrinho').click();
    await page.getByRole('link', { name: 'Finalizar compra' }).click();
    await expect(page).toHaveURL('/checkout');

    // Order summary mirrors the cart (items + total)
    const lines = page.locator('.checkout-summary-line');
    await expect(lines).toHaveCount(2);
    await expect(lines.filter({ hasText: 'Morango' })).toContainText(/R\$\s*8,90/);
    await expect(lines.filter({ hasText: 'Cenoura' })).toContainText(/R\$\s*3,50/);
    await expect(page.locator('.checkout-summary-total')).toHaveText(/R\$\s*12,40/);

    // Delivery information from the profile, read-only with an edit link
    const delivery = page.locator('.checkout-delivery');
    await expect(delivery).toContainText('Maria Oliveira');
    await expect(delivery).toContainText('Avenida Paulista, 1578');
    await expect(delivery.getByRole('link', { name: 'Editar perfil' })).toBeVisible();

    // Pix payment
    await page.getByRole('radio', { name: 'Pix' }).check();
    await page.getByRole('button', { name: 'Confirmar pagamento' }).click();

    // Processing indicator with the confirm action disabled (~1.2s simulated delay)
    await expect(page.getByRole('button', { name: 'Processando pagamento…' })).toBeDisabled();

    // Confirmation with order number and paid total; cart badge gone
    await expect(page.locator('.checkout-success')).toBeVisible();
    await expect(page.locator('.checkout-success-id')).toHaveText(/^ped-\d+$/);
    await expect(page.locator('.checkout-success-total')).toHaveText(/R\$\s*12,40/);
    await expect(page.locator('app-navbar .cart-badge')).toHaveCount(0);

    // Back to the store resets the checkout
    await page.getByRole('button', { name: 'Voltar à loja' }).click();
    await expect(page).toHaveURL('/');
  });

  test('blocks a card submission with empty fields and shows field-level messages', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByLabel('Adicionar Morango').click();
    await page.getByLabel('Carrinho').click();
    await page.getByRole('link', { name: 'Finalizar compra' }).click();

    await page.getByRole('radio', { name: 'Cartão de crédito' }).check();
    await page.getByRole('button', { name: 'Confirmar pagamento' }).click();

    await expect(page.getByText('Informe o número do cartão.')).toBeVisible();
    await expect(page.getByText('Informe o nome do titular.')).toBeVisible();
    await expect(page.getByText('Informe a validade do cartão.')).toBeVisible();
    await expect(page.getByText('Informe o código de segurança.')).toBeVisible();

    // An invalid format is also flagged per field
    await page.getByLabel('Número do cartão').fill('1234 5678');
    await expect(page.getByText('O número do cartão deve ter 16 dígitos.')).toBeVisible();

    // Payment was never submitted: no processing state, cart untouched
    await expect(page.getByText('Processando pagamento…')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Confirmar pagamento' })).toBeEnabled();
    await expect(page.locator('app-navbar .cart-badge')).toHaveText('1');
  });

  test('shows the payment error for a card ending in 0000 and succeeds on retry', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByLabel('Adicionar Morango').click();
    await page.getByLabel('Carrinho').click();
    await page.getByRole('link', { name: 'Finalizar compra' }).click();

    await page.getByRole('radio', { name: 'Cartão de crédito' }).check();
    await page.getByLabel('Número do cartão').fill('4111 1111 1111 0000');
    await page.getByLabel('Nome do titular').fill('Maria Oliveira');
    await page.getByLabel('Validade').fill('12/30');
    await page.getByLabel('CVV').fill('123');
    await page.getByRole('button', { name: 'Confirmar pagamento' }).click();

    // Deterministic failure: error message with retry, cart intact
    const error = page.locator('.checkout-error');
    await expect(error).toBeVisible();
    await expect(error).toContainText('Não foi possível processar o pagamento');
    await expect(page.locator('app-navbar .cart-badge')).toHaveText('1');

    // Fixing the card number and retrying succeeds
    await page.getByLabel('Número do cartão').fill('4111 1111 1111 1111');
    await page.getByRole('button', { name: 'Tentar novamente' }).click();

    await expect(page.locator('.checkout-success')).toBeVisible();
    await expect(page.locator('.checkout-success-id')).toHaveText(/^ped-\d+$/);
    await expect(page.locator('.checkout-success-total')).toHaveText(/R\$\s*8,90/);
    await expect(page.locator('app-navbar .cart-badge')).toHaveCount(0);
  });

  test('navigating directly to /checkout with an empty cart shows only the guard message', async ({
    page,
  }) => {
    await page.goto('/checkout');

    await expect(page.locator('.checkout-empty-message')).toContainText(
      'Seu carrinho está vazio',
    );
    await expect(page.getByRole('link', { name: 'Voltar ao catálogo' })).toBeVisible();
    await expect(page.locator('form')).toHaveCount(0);
    await expect(page.locator('.checkout-summary')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Confirmar pagamento' })).toHaveCount(0);
  });
});
