export class DashboardPage {
  constructor(page) {
    this.page = page;
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutMenuItem = page.getByRole('menuitem', { name: 'Logout' });
    this.sidebar = page.getByRole('navigation', { name: 'Sidepanel' });
  }

  async navigate() {
    await this.page.goto('/web/index.php/dashboard/index', {
      waitUntil: 'domcontentloaded',
    });
  }

  async navigateToMenu(menuName) {
    await this.page.getByRole('link', { name: menuName }).click();
  }

  async logout() {
    await this.userDropdown.click();
    await this.logoutMenuItem.click();
  }
}
