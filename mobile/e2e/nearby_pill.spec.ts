import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 360, height: 780 }, geolocation: { latitude: -20.5386, longitude: -47.4009 }, permissions: ['geolocation'] });

test('Perto de mim: a etiqueta da próxima missa cabe no cartão no celular', async ({ page }) => {
  await page.goto('http://localhost:3001');
  await page.getByRole('button', { name: /Paróquias/ }).first().click();
  await page.getByText('Perto de mim').first().click();
  const pills = page.getByText(/^Próxima missa: /);
  await expect(pills.first()).toBeVisible({ timeout: 15000 });
  const overflowing = await pills.evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().right > window.innerWidth - 20).length);
  expect(overflowing).toBe(0);
});
