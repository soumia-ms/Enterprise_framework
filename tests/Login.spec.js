import { test, expect } from '../fixtures/test.js';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';

test.describe('Authentication & Session Management', () => {
  test('should verify login page UI elements @smoke', async ({ unauthenticatedPage }) => {
    const loginPage = new LoginPage(unauthenticatedPage);
    await loginPage.navigate();
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('should show error for invalid credentials @regression', async ({ unauthenticatedPage }) => {
    const loginPage = new LoginPage(unauthenticatedPage);
    await loginPage.navigate();
    await loginPage.login('InvalidUser', 'InvalidPassword123');
    await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
  });

  test('should load dashboard instantly via authenticated session @smoke', async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.navigate();
    await expect(dashboardPage.dashboardHeading).toBeVisible({ timeout: 15000 });
  });
});
