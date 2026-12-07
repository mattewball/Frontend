import { test, expect } from '@playwright/test';

test('Главный сценарий: загрузка и старт игры', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Змейка');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(500);
  await expect(page.locator('.overlay')).toBeHidden();
});

test('Сценарий 1: Кнопка Назад сохраняет фильтр поиска', async ({ page }) => {
  await page.goto('/skins');
  
  const input = page.getByPlaceholder('Поиск скина...');
  await input.fill('neon');
  
  await expect(page.getByText('Classic Green')).toBeHidden();
  await expect(page.getByText('Neon Blue')).toBeVisible();
  
  await page.getByRole('link', { name: 'Neon Blue' }).click();
  await expect(page.locator('h1')).toHaveText('Neon Blue');
  
  await page.goBack();
  
  await expect(input).toHaveValue('neon');
  await expect(page.getByText('Classic Green')).toBeHidden();
  await expect(page.getByText('Neon Blue')).toBeVisible();
});

test('Сценарий 2: Прямая ссылка на объект и перезагрузка', async ({ page }) => {
  await page.goto('/skins/2');
  
  await expect(page.locator('h1')).toHaveText('Neon Blue');
  
  await page.reload();
  
  await expect(page.locator('h1')).toHaveText('Neon Blue');
});