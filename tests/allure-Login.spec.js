import { test, expect } from '../fixtures/test.js';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import * as allure from 'allure-js-commons';

test.describe('Allure - Authentication & Session Management', () => {
  test('should verify login page UI elements @smoke', async ({ unauthenticatedPage }) => {
    await allure.epic('Identity & Access Management');
    await allure.feature('Authentication');
    await allure.story('Login Screen Layout');
    await allure.severity('normal');

    const loginPage = new LoginPage(unauthenticatedPage);

    await test.step('Navigate to login screen', async () => {
      await loginPage.navigate();
    });

    await test.step('Verify visibility of core input controls', async () => {
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
    });
  });

  test('Allure - should show error for invalid credentials @regression', async ({
    unauthenticatedPage,
  }) => {
    await allure.epic('Identity & Access Management');
    await allure.feature('Authentication');
    await allure.story('Negative Authentication');
    await allure.severity('critical');

    const loginPage = new LoginPage(unauthenticatedPage);

    await test.step('Navigate to login screen', async () => {
      await loginPage.navigate();
    });

    await test.step('Attempt login with invalid credentials', async () => {
      await loginPage.login('InvalidUser', 'InvalidPassword123');
    });

    await test.step('Assert error alert banner is displayed', async () => {
      await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
    });
  });

  test('Allure - should load dashboard instantly via authenticated session @smoke', async ({
    page,
  }) => {
    await allure.epic('Dashboard');
    await allure.feature('Navigation');
    await allure.story('Session Persistence');
    await allure.severity('blocker');

    const dashboardPage = new DashboardPage(page);

    await test.step('Navigate directly to dashboard route', async () => {
      await dashboardPage.navigate();
    });

    await test.step('Assert dashboard heading is visible without login prompts', async () => {
      await expect(dashboardPage.dashboardHeading).toBeVisible({ timeout: 15000 });
    });
  });
});
