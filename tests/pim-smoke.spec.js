import { test, expect } from '../fixtures/test.js';
import { PimPage } from '../pages/PIMPage.js';
import { ProfilePage } from '../pages/ProfilePage.js';

test.describe('PIM & Profile Smoke Tests', () => {
  test('should load PIM employee list directly @smoke', async ({ page }) => {
    const pimPage = new PimPage(page);
    await pimPage.navigate();
    await expect(pimPage.addEmployeeButton).toBeVisible();
    await expect(pimPage.searchButton).toBeVisible();
  });

  test('should load My Info profile details directly @smoke', async ({ page }) => {
    const profilePage = new ProfilePage(page);
    await profilePage.navigate();
    await expect(profilePage.personalDetailsHeading).toBeVisible({ timeout: 15000 });
    await expect(profilePage.addAttachmentButton).toBeVisible();
  });
});
