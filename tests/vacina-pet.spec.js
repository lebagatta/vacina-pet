import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test.describe('Vacina Pet — Fluxos Críticos E2E', () => {
  test('1. Deve bloquear login com campos vazios e exibir mensagem obrigatória', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByTestId('login-submit').click();

    await expect(page.getByText(/informe o e-mail/i)).toBeVisible();
  });

  test('2. Deve ocultar selo Tutor VIP e exibir orientação quando houver dose atrasada', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByTestId('login-email').fill('carla.pendente@example.com');
    await page.getByTestId('login-senha').fill('senha123');
    await page.getByTestId('login-submit').click();

    await expect(page.getByText(/atrasad/i)).toBeVisible();
    await expect(page.getByTestId('selo-vip')).toBeHidden();
    await expect(page.getByTestId('motivo-vip')).toContainText(/dose atrasada|atrasada/i);
  });

  test('3. Deve ativar selo Tutor VIP ao registrar 1ª dose dentro do prazo', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByTestId('ir-cadastro').click();
    await page.getByTestId('cad-tutor-nome').fill('Tutor Novo');
    await page.getByTestId('cad-tutor-email').fill(`tutor.novo.${Date.now()}@example.com`);
    await page.getByTestId('cad-tutor-senha').fill('senha123');
    await page.getByTestId('cad-pet-nome').fill('Rex');
    await page.getByTestId('cad-pet-especie').selectOption('Cão');
    await page.getByTestId('cad-pet-fase').selectOption('Filhote');
    await page.getByTestId('cad-submit').click();

    await page.getByTestId('vacina-check-vac-v10').check();
    await page.getByRole('button', { name: 'Registrar aplicação · 1ª dose' }).click();
    await page.getByLabel('Data da aplicação').fill('2026-06-15');
    await page.getByRole('button', { name: 'Confirmar aplicação' }).click();

    await expect(page.getByTestId('selo-vip')).toBeVisible();
    await expect(page.getByTestId('aviso')).toContainText(/conquistou o selo Tutor VIP/i);
  });
});