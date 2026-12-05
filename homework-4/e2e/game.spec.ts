import { test, expect } from '@playwright/test';

test('Главный сценарий: загрузка, старт и движение змейки', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('h1')).toHaveText('Змейка');

  await expect(page.getByText('Classic Green')).toBeVisible();

  const canvas = page.locator('#game');
  
  const initialX = await canvas.getAttribute('data-snake-x');

  await page.keyboard.press('ArrowRight');

  await page.waitForTimeout(400);

  const newX = await canvas.getAttribute('data-snake-x');

  expect(newX).not.toBe(initialX);

  await expect(page.locator('.overlay')).toBeHidden();
});