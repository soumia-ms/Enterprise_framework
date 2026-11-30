import { test, expect } from '../fixtures/test.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { LoginPage } from '../pages/LoginPage.js';

test.describe('Dashboard Navigation & Session Termination', () => {
  test('should verify dashboard widgets and sidepanel navigation @smoke', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.navigate();
    await expect(dashboardPage.dashboardHeading).toBeVisible({ timeout: 15000 });
    await expect(dashboardPage.sidebar).toBeVisible();

    await dashboardPage.navigateToMenu('PIM');
    await expect(page).toHaveURL(/.*\/pim\/viewEmployeeList/);
  });

  test('should terminate session via logout and redirect to login @regression', async ({
    browser,
  }) => {
    // Dynamically resolve environment (QA or PROD)
    const currentEnv = (process.env.ENV || process.env.TEST_ENV || 'qa').toLowerCase();
    const envPrefix = currentEnv.toUpperCase();

    const targetBaseUrl = process.env[`${envPrefix}_BASE_URL`] || process.env.BASE_URL;
    const username = process.env[`${envPrefix}_USERNAME`];
    const password = process.env[`${envPrefix}_PASSWORD`];

    const context = await browser.newContext({ baseURL: targetBaseUrl });
    const page = await context.newPage();
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.navigate();
    await loginPage.login(username, password);

    await expect(dashboardPage.dashboardHeading).toBeVisible({ timeout: 15000 });
    await dashboardPage.logout();

    await expect(page).toHaveURL(/.*\/auth\/login/);
    await expect(loginPage.usernameInput).toBeVisible({ timeout: 10000 });

    await context.close();
  });
});
