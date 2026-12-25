import { test, expect } from '@playwright/test';

// Dados reais: Rifaina tem uma paróquia, com missa em poucos dias da semana.
test('aba Missas filtra por cidade, lembra a escolha e aponta a próxima missa', async ({ page, request }) => {
  const churches = (await (await request.get('http://localhost:3000/api/churches')).json()).data as { id: number; city: string }[];
  const masses = (await (await request.get('http://localhost:3000/api/masses')).json()).data as { churchId: number; dayOfWeek: string }[];
  const ids = churches.filter((c) => c.city === 'Rifaina').map((c) => c.id);
  const days = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];
  const count = (day: string) => masses.filter((m) => ids.includes(m.churchId) && m.dayOfWeek === day).length;
  const withMass = days.find((d) => count(d) > 0)!;
  const without = days.find((d) => count(d) === 0)!;
  expect(withMass && without).toBeTruthy();

  const openMasses = async () => {
    await page.goto('http://localhost:3001');
    await page.getByRole('button', { name: /Missas\/semana/ }).click();
  };
  await openMasses();
  await page.getByRole('button', { name: 'Rifaina', exact: true }).click();
  await page.getByRole('button', { name: new RegExp(`^${withMass}`) }).click();
  await expect(page.getByRole('button', { name: /^Missa às/ })).toHaveCount(count(withMass));

  await page.getByRole('button', { name: new RegExp(`^${without}`) }).click();
  await expect(page.getByText(/não há missa cadastrada em Rifaina/)).toBeVisible();
  await page.getByText(/^Ver /).click();
  await expect(page.getByRole('button', { name: /^Missa às/ }).first()).toBeVisible();

  // Reabrir o app mantém a cidade, agora no começo da lista.
  await openMasses();
  await expect(page.getByRole('button', { name: 'Rifaina', exact: true })).toBeInViewport();
  await page.getByRole('button', { name: new RegExp(`^${withMass}`) }).click();
  await expect(page.getByRole('button', { name: /^Missa às/ })).toHaveCount(count(withMass));
});
