import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { CoiRequestPage } from '../pages/coi-request.page';
import { ExpenseRequestPage } from '../pages/expense-request.page';
import { IncidentCreatePage } from '../pages/incident-create.page';
/**
 * Extended test fixtures providing ITSM page objects.
 * Import this instead of @playwright/test in all test files.
 */
type PageFixtures = {
  loginPage: LoginPage;
  coiRequestPage: CoiRequestPage;
  expenseRequestPage: ExpenseRequestPage;
  incidentCreatePage: IncidentCreatePage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  coiRequestPage: async ({ page }, use) => {
    await use(new CoiRequestPage(page));
  },
  expenseRequestPage: async ({ page }, use) => {
    await use(new ExpenseRequestPage(page));
  },
  incidentCreatePage: async ({ page }, use) => {
    await use(new IncidentCreatePage(page));
  },
});

export { expect } from '@playwright/test';
