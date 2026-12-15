import { expect, test } from '@playwright/test';

test('home page renders HealthMate AI heading and auth links', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /Understand Your Medical Reports Simply/i }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /Sign In/i })).toBeVisible();
});
