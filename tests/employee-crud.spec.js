import { test, expect } from '../fixtures/test.js';
import { PimPage } from '../pages/PIMPage.js';
import { UserFactory } from '../test-data/user.factory.js';

test.describe('PIM Employee Management & CRUD', () => {
  test('should create employee with dynamic Faker data and verify in table @critical @smoke', async ({
    page,
  }) => {
    const pimPage = new PimPage(page);
    const employee = UserFactory.createRandomEmployee();

    await pimPage.navigate();
    await pimPage.addEmployee(employee.firstName, employee.lastName, employee.employeeId);
    await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });

    await pimPage.navigate();
    await pimPage.searchByEmployeeId(employee.employeeId);

    await expect(pimPage.tableRows.first()).toBeVisible({ timeout: 15000 });
    await expect(pimPage.tableRows.first()).toContainText(employee.employeeId);
  });

  test('should search employee by ID and verify table filtering @regression', async ({ page }) => {
    const pimPage = new PimPage(page);
    const employee = UserFactory.createRandomEmployee();

    await pimPage.navigate();
    await pimPage.addEmployee(employee.firstName, employee.lastName, employee.employeeId);
    await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });

    await pimPage.navigate();
    await pimPage.searchByEmployeeId(employee.employeeId);

    await expect(pimPage.tableRows.first()).toBeVisible({ timeout: 15000 });
    await expect(pimPage.tableRows.first()).toContainText(employee.employeeId);
  });

  test('should delete employee record and confirm deletion modal @regression', async ({ page }) => {
    const pimPage = new PimPage(page);
    const employee = UserFactory.createRandomEmployee();

    await pimPage.navigate();
    await pimPage.addEmployee(employee.firstName, employee.lastName, employee.employeeId);
    await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });

    await pimPage.navigate();
    await pimPage.searchByEmployeeId(employee.employeeId);
    await expect(pimPage.tableRows.first()).toBeVisible({ timeout: 15000 });

    await pimPage.deleteFirstEmployee();
    await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });
  });
});
