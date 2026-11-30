import { test, expect } from '../fixtures/test.js';
import { ProfilePage } from '../pages/ProfilePage.js';
import { DateHelper } from '../utils/date.helper.js';
import { UserFactory } from '../test-data/user.factory.js';
import path from 'path';
import fs from 'fs';

test.describe('Profile Details, Date Pickers & File Operations', () => {
  test('should update profile name and validate date picker via Temporal API @regression', async ({
    page,
  }) => {
    const profilePage = new ProfilePage(page);
    const employee = UserFactory.createRandomEmployee();

    await profilePage.navigate();
    await expect(profilePage.personalDetailsHeading).toBeVisible({ timeout: 15000 });

    await profilePage.updateName(employee.firstName, employee.lastName);
    await expect(profilePage.toastSuccess).toBeVisible({ timeout: 15000 });

    const validBirthDate = DateHelper.getPastDate(365 * 30);
    await profilePage.dateOfBirthInput.clear();
    await profilePage.dateOfBirthInput.fill(validBirthDate);
    await profilePage.savePersonalDetailsButton.click();

    await expect(profilePage.toastSuccess).toBeVisible({ timeout: 15000 });
  });

  test('should upload document attachment to user profile @critical', async ({ page }) => {
    const profilePage = new ProfilePage(page);
    const uploadFilePath = 'test-data/uploads/sample-resume.txt';

    await profilePage.navigate();
    await expect(profilePage.personalDetailsHeading).toBeVisible({ timeout: 15000 });

    await profilePage.uploadAttachment(uploadFilePath);

    await expect(profilePage.toastSuccess).toBeVisible({ timeout: 15000 });
    await expect(profilePage.attachmentRows.first()).toBeVisible({ timeout: 15000 });
  });
  // Replace test 3 in tests/profile-attachments.spec.js:
  test('should intercept and download file to test-data/downloads/ @regression', async ({
    page,
  }) => {
    const profilePage = new ProfilePage(page);

    await profilePage.navigate();
    await expect(profilePage.personalDetailsHeading).toBeVisible({ timeout: 15000 });

    // Ensure at least one attachment exists before attempting download
    const hasAttachments = await profilePage.attachmentRows.count();
    if (hasAttachments === 0) {
      await profilePage.uploadAttachment('test-data/uploads/sample-resume.txt');
      await expect(profilePage.toastSuccess).toBeVisible({ timeout: 15000 });
    }

    // 1. Set up download listener before clicking
    const downloadPromise = page.waitForEvent('download');

    // 2. Click the download icon directly (avoids clicking the Edit pencil icon)
    const downloadButton = profilePage.attachmentRows.first().locator('.bi-download');
    await downloadButton.click();

    // 3. Save to downloads directory
    const download = await downloadPromise;
    const downloadDest = path.resolve(
      process.cwd(),
      'test-data/downloads',
      download.suggestedFilename(),
    );
    await download.saveAs(downloadDest);

    expect(fs.existsSync(downloadDest)).toBe(true);
    expect(fs.statSync(downloadDest).size).toBeGreaterThan(0);
  });
});
