import { test as base, expect } from '@playwright/test';

const currentEnv = (process.env.ENV || process.env.TEST_ENV || 'qa').toLowerCase();
const envPrefix = currentEnv.toUpperCase();

async function usePage(browser, use, authenticated) {
  const targetBaseUrl = process.env[`${envPrefix}_BASE_URL`] || process.env.BASE_URL;
  if (!targetBaseUrl) {
    throw new Error(`Missing ${envPrefix}_BASE_URL or BASE_URL in .env.${currentEnv}`);
  }

  let username;
  let password;
  if (authenticated) {
    username = process.env[`${envPrefix}_USERNAME`];
    password = process.env[`${envPrefix}_PASSWORD`];

    if (!username || !password) {
      throw new Error(
        `Missing credentials: Ensure ${envPrefix}_USERNAME and ${envPrefix}_PASSWORD are set in .env.${currentEnv}`,
      );
    }
  }

  const context = await browser.newContext({ baseURL: targetBaseUrl });
  try {
    const page = await context.newPage();
    if (authenticated) {
      await page.goto('/web/index.php/auth/login', { waitUntil: 'domcontentloaded' });
      await page.getByPlaceholder('Username').fill(username);
      await page.getByPlaceholder('Password').fill(password);
      await page.getByRole('button', { name: 'Login' }).click();
      await page.waitForURL('**/dashboard/**', { timeout: 30000 });
    }

    await use(page);
  } finally {
    await context.close();
  }
}

export const test = base.extend({
  page: async ({ browser }, use) => {
    await usePage(browser, use, true);
  },
  unauthenticatedPage: async ({ browser }, use) => {
    await usePage(browser, use, false);
  },
});

export { expect };
