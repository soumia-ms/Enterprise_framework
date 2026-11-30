import { test, expect } from '../fixtures/test.js';
import { PimPage } from '../pages/PIMPage.js';
import { UserFactory } from '../test-data/user.factory.js';
import * as allure from 'allure-js-commons';

test.describe('Allure - PIM Employee Management & CRUD', () => {
  test('should create employee with dynamic Faker data and verify in table @critical @smoke', async ({
    page,
  }) => {
    await allure.epic('PIM (Personnel Information Management)');
    await allure.feature('Employee CRUD');
    await allure.story('Create New Employee');
    await allure.severity('critical');

    const pimPage = new PimPage(page);
    const employee = UserFactory.createRandomEmployee();

    await test.step('Navigate to PIM and submit new employee form', async () => {
      await pimPage.navigate();
      await pimPage.addEmployee(employee.firstName, employee.lastName, employee.employeeId);
    });

    await test.step('Verify success toast notification', async () => {
      await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });
    });

    await test.step('Search by unique generated ID in employee table', async () => {
      await pimPage.navigate();
      await pimPage.searchByEmployeeId(employee.employeeId);
    });

    await test.step('Verify table returns the created record', async () => {
      await expect(pimPage.tableRows.first()).toBeVisible({ timeout: 15000 });
      await expect(pimPage.tableRows.first()).toContainText(employee.employeeId);
    });
  });

  test('Allure - should search employee by ID and verify table filtering @regression', async ({
    page,
  }) => {
    await allure.epic('PIM (Personnel Information Management)');
    await allure.feature('Employee Search');
    await allure.story('Filter by Employee ID');
    await allure.severity('normal');

    const pimPage = new PimPage(page);
    const employee = UserFactory.createRandomEmployee();

    await test.step('Seed new employee for test isolation', async () => {
      await pimPage.navigate();
      await pimPage.addEmployee(employee.firstName, employee.lastName, employee.employeeId);
      await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });
    });

    await test.step('Filter table by employee ID', async () => {
      await pimPage.navigate();
      await pimPage.searchByEmployeeId(employee.employeeId);
    });

    await test.step('Assert exact employee record is rendered', async () => {
      await expect(pimPage.tableRows.first()).toBeVisible({ timeout: 15000 });
      await expect(pimPage.tableRows.first()).toContainText(employee.employeeId);
    });
  });

  test('Allure - should delete employee record and confirm deletion modal @regression', async ({
    page,
  }) => {
    await allure.epic('PIM (Personnel Information Management)');
    await allure.feature('Employee CRUD');
    await allure.story('Delete Employee');
    await allure.severity('critical');

    const pimPage = new PimPage(page);
    const employee = UserFactory.createRandomEmployee();

    await test.step('Seed temporary employee record to delete', async () => {
      await pimPage.navigate();
      await pimPage.addEmployee(employee.firstName, employee.lastName, employee.employeeId);
      await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });
    });

    await test.step('Allure - Locate seeded employee in table', async () => {
      await pimPage.navigate();
      await pimPage.searchByEmployeeId(employee.employeeId);
      await expect(pimPage.tableRows.first()).toBeVisible({ timeout: 15000 });
    });

    await test.step('Allure - Click delete action and confirm deletion dialog', async () => {
      await pimPage.deleteFirstEmployee();
      await expect(pimPage.toastSuccess).toBeVisible({ timeout: 15000 });
    });
  });
});
