import { test, expect } from '@playwright/test';

test.describe('Fix-It Smoke Test', () => {
  test('should render application, load sample diff, and execute review workflow', async ({ page }) => {
    // 1. Navigate to home page
    await page.goto('/');

    // 2. Check title and brand
    await expect(page.locator('h1')).toContainText('Fix-It');
    await expect(page.locator('h2')).toContainText('Fix-It: Autonomous Git Diff Security & Code Auditor');

    // 3. Verify textarea has pre-filled sample diff
    const textarea = page.locator('textarea');
    await expect(textarea).toBeVisible();
    const value = await textarea.inputValue();
    expect(value).toContain('src/auth/token-service.ts');

    // 4. Click Review & Fix button
    const reviewBtn = page.getByRole('button', { name: /Review & Fix/i });
    await expect(reviewBtn).toBeEnabled();
    await reviewBtn.click();

    // 5. Verify agent execution log renders steps
    await expect(page.getByText('Live Agent Execution Log')).toBeVisible();
    await expect(page.getByText(/Step 1: Plan/i)).toBeVisible();
    await expect(page.getByText(/Step 2: Analyse/i)).toBeVisible();

    // 6. Wait for analysis completion and verify findings dashboard
    await expect(page.getByText('Audit Findings')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Proposed Security Patch')).toBeVisible();
    await expect(page.getByText('Simulated Test Execution Harness')).toBeVisible();

    // 7. Verify Copy Report button exists
    const copyReportBtn = page.getByRole('button', { name: /Copy Report/i });
    await expect(copyReportBtn).toBeVisible();
  });
});
