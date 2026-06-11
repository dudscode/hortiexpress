import { expect, test } from '@playwright/test';

// User Story 4 — Save the Current Storefront View as a PDF (Acceptance Scenarios 1–3
// plus the mobile/full-page edge case)
test.describe('US4: save the current storefront view as a PDF', () => {
  test('downloads a PDF of the current view, disabling the button while exporting', async ({
    page,
  }) => {
    await page.goto('/');
    const saveButton = page.getByLabel('Salvar em PDF');
    await expect(saveButton).toBeEnabled();

    const downloadPromise = page.waitForEvent('download');
    await saveButton.click();

    // While the export runs, the control is disabled and a loading indicator shows
    await expect(saveButton).toBeDisabled();
    await expect(page.locator('.pdf-export__loading')).toBeVisible();

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('hortiexpress-storefront.pdf');

    // After completion the control returns to idle
    await expect(saveButton).toBeEnabled();
    await expect(page.locator('.pdf-export__loading')).toHaveCount(0);
    await expect(page.locator('.pdf-export__error')).toHaveCount(0);
  });

  test('captures the full page content on a narrow 360px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');

    // Content extends well below the fold on a 360px-wide viewport
    const shellHeight = await page.locator('#site-shell').evaluate((el) => el.scrollHeight);
    expect(shellHeight).toBeGreaterThan(640);

    const downloadPromise = page.waitForEvent('download');
    await page.getByLabel('Salvar em PDF').click();

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('hortiexpress-storefront.pdf');

    const path = await download.path();
    expect(path).toBeTruthy();
    const fs = await import('fs');
    const stats = fs.statSync(path);
    // A multi-page capture of the full storefront is far larger than an
    // empty/viewport-only document
    expect(stats.size).toBeGreaterThan(50_000);
  });

  test('works after filtering to a category (current view is captured)', async ({ page }) => {
    await page.goto('/');
    await page.locator('.cat-tab', { hasText: 'Frutas' }).click();
    await expect(page.locator('app-product-card')).toHaveCount(3);

    const downloadPromise = page.waitForEvent('download');
    await page.getByLabel('Salvar em PDF').click();

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('hortiexpress-storefront.pdf');
  });
});
