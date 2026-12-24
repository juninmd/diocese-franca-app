import { test, expect } from '@playwright/test';

const openAt = async (page: import('@playwright/test').Page, time: string) => {
  await page.clock.setFixedTime(new Date(`2026-12-24T${time}:00-03:00`)); // quinta-feira
  await page.goto('http://localhost:3001');
  await page.getByRole('button', { name: /Missas\/semana/ }).click();
  await expect(page.getByText('Hoje, quinta-feira')).toBeVisible({ timeout: 15000 });
};
const rows = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /^Missa às/ });

test('aba Missas recolhe as que já passaram e começa pela próxima', async ({ page, request }) => {
  const masses = (await (await request.get('http://localhost:3000/api/masses/by-day/quinta-feira')).json()).data as { time: string }[];
  const past = masses.filter((m) => m.time < '17:30').length;
  await openAt(page, '17:30');
  await expect(rows(page)).toHaveCount(masses.length - past);
  await expect(rows(page).first()).toHaveAccessibleName(/próxima$/);
  await page.getByRole('button', { name: `Ver ${past} missas que já passaram` }).click();
  await expect(rows(page)).toHaveCount(masses.length);

  // Em outro dia nada é recolhido.
  await page.getByRole('button', { name: /^Domingo, dia/ }).click();
  await expect(page.getByText(/que já passaram/)).toHaveCount(0);
});

test('aba Missas avisa quando as de hoje já passaram', async ({ page }) => {
  await openAt(page, '23:50');
  await expect(page.getByText('As missas de hoje já passaram.')).toBeVisible();
  await expect(rows(page)).toHaveCount(0);
});
