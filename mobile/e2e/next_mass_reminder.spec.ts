import { test, expect } from '@playwright/test';

test('próxima missa conta dias do calendário e o lembrete segue o relógio do toque', async ({ page, context }) => {
  await context.grantPermissions(['notifications']);
  // Sexta 21:00 em Franca: a missa de domingo de manhã está a menos de 36h, mas é "em 2 dias".
  await page.clock.install({ time: new Date('2026-12-18T21:00:00-03:00') });
  await page.goto('http://localhost:3001/');
  await page.getByText(/Igrejas/i).first().click({ force: true });
  await page.getByRole('button', { name: /^Paróquia São Francisco de Assis, Franca/ }).first().click();
  await expect(page.getByText(/^Domingo às 0\d:\d{2} \(em 2 dias\)$/)).toBeVisible({ timeout: 10000 });

  // A tela ficou aberta até domingo cedo: o aviso é 30 min antes da missa de hoje, não na segunda.
  await page.clock.setSystemTime(new Date('2026-12-20T06:00:00-03:00'));
  await page.getByText('Lembrar-me').click();
  await expect(page.getByText(/Vamos avisar hoje às \d{2}:\d{2} \(30 min antes da missa\)/)).toBeVisible({ timeout: 10000 });
});
