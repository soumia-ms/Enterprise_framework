import path from 'path';

export class ProfilePage {
  constructor(page) {
    this.page = page;
    this.personalDetailsHeading = page.getByRole('heading', { name: 'Personal Details' });
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.savePersonalDetailsButton = page.getByRole('button', { name: 'Save' }).first();

    this.dateOfBirthInput = page.locator('.oxd-date-input input').last();

    this.addAttachmentButton = page.getByRole('button', { name: 'Add' }).last();
    this.fileInput = page.locator('input[type="file"]');
    this.saveAttachmentButton = page.getByRole('button', { name: 'Save' }).last();
    this.attachmentRows = page.locator('.orangehrm-attachment .oxd-table-card');
    this.toastSuccess = page.locator('.oxd-toast--success');
  }

  async navigate() {
    await this.page.goto('/web/index.php/pim/viewMyDetails', {
      waitUntil: 'domcontentloaded',
    });
  }

  async updateName(firstName, lastName) {
    await this.firstNameInput.clear();
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.clear();
    await this.lastNameInput.fill(lastName);
    await this.savePersonalDetailsButton.click();
  }

  async uploadAttachment(relativeFilePath) {
    const absolutePath = path.resolve(process.cwd(), relativeFilePath);
    await this.addAttachmentButton.click();
    await this.fileInput.setInputFiles(absolutePath);
    await this.saveAttachmentButton.click();
  }
}
