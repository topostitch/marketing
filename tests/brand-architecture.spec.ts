import { test, expect } from '@playwright/test';

test('functional offering labels retain stable order and inquiry routes', async ({ page }) => {
  await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
  await page.goto('/services');
  for (const [id, name, descriptor, price] of [
    ['basic', 'Form', '3D asset creation', '$149'],
    ['ecommerce', 'Format', 'Commerce-ready asset production', '$299'],
  ]) {
    const offer = page.locator(`article#${id}`);
    await expect(offer.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(offer.getByText(descriptor, { exact: true })).toBeVisible();
    await expect(offer).toContainText(price);
    await expect(offer.getByRole('link', { name: `Buy ${name}` })).toHaveAttribute('href', `/order?deliverable=${id}`);
    await offer.getByRole('link', { name: `Buy ${name}` }).click();
    await expect(page.getByRole('combobox', { name: 'Desired deliverable', exact: true })).toHaveValue(id);
    await page.goto('/services');
  }
  await expect(page.locator('article#custom').getByRole('link', { name: 'Discuss Assembly' })).toHaveAttribute('href', '/request?offer=custom');
  for (const name of ['Survey','Direction','Framework','Integration','Measure','Embedded']) {
    await expect(page.locator('#practice-offerings').getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Discuss a Practice engagement' })).toHaveAttribute('href', '/request?offer=partnership');
});
