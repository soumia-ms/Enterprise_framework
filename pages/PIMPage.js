export class PimPage {
  constructor(page) {
    this.page = page;
    this.addEmployeeButton = page.getByRole('button', { name: 'Add' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.saveButton = page.getByRole('button', { name: 'Save' }).first();
    this.confirmDeleteButton = page.getByRole('button', { name: 'Yes, Delete' });

    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = page.locator('.oxd-grid-2 input').last();

    this.employeeIdSearchInput = page.locator('.oxd-input-group:has-text("Employee Id") input');
    this.employeeNameSearchInput = page.getByPlaceholder('Type for hints...').first();

    this.tableRows = page.locator('.oxd-table-card');
    this.toastSuccess = page.locator('.oxd-toast--success');
  }

  async navigate() {
    await this.page.goto('/web/index.php/pim/viewEmployeeList', {
      waitUntil: 'domcontentloaded',
    });
  }

  async addEmployee(firstName, lastName, employeeId) {
    await this.addEmployeeButton.click();
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);

    if (employeeId) {
      await this.employeeIdInput.clear();
      await this.employeeIdInput.fill(employeeId);
    }

    await this.saveButton.click();
  }

  async searchByEmployeeId(id) {
    await this.employeeIdSearchInput.fill(id);
    await this.searchButton.click();
  }

  async searchByEmployeeName(name) {
    await this.employeeNameSearchInput.fill(name);
    await this.searchButton.click();
  }

  async deleteFirstEmployee() {
    // Target the specific trash icon, avoiding the edit/pencil button
    const deleteIcon = this.tableRows.first().locator('.bi-trash');
    await deleteIcon.click();
    await this.confirmDeleteButton.click();
  }
}
