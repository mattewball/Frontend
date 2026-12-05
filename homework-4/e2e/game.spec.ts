import { test, expect } from '@playwright/test';

test('Главный сценарий: загрузка и старт игры', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('h1')).toHaveText('Змейка');

  await expect(page.getByText('Classic Green')).toBeVisible();

  await page.keyboard.press('ArrowRight');

  await page.waitForTimeout(500);

  await expect(page.locator('.overlay')).toBeHidden();
});