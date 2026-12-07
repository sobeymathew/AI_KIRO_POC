import { test, expect } from '../../fixtures/base.fixture';
import { IncidentFormData } from '../../pages/incident-create.page';

/**
 * Smoke Test: Incident Creation with All Mandatory Fields
 *
 * Azure DevOps Work Item: 58
 * Test Cases: TC-63 (Happy Path E2E), TC-64 (Validation), TC-65 (Category dependency), TC-66 (E2E Journey)
 * Feature: src/test-case-management/features/istm/incident-creation.feature
 *
 * Automates the primary acceptance criterion:
 *   Given all mandatory fields are filled, the form submits successfully
 *   and a unique Incident Number is generated and displayed.
 */
test.describe('Incident Creation - Smoke @smoke @incident', () => {
  test.setTimeout(120000);

  // Test data — verified from live form 2026-12-07
  const incidentData: IncidentFormData = {
    urgency: 'Low \u2013 Productivity not impacted',
    category: 'Network & Connectivity',
    subCategory: 'VPN / ZTNA',
    briefDescription: 'Test incident for validation',
    detailedDescription: 'This is a test incident created to verify the creation workflow',
  };

  test.beforeEach(async ({ page }) => {
    // Background: Login to ITSM portal
    const baseUrl =
      process.env.BASE_URL || 'https://milestoneitsm--itsmcopy.sandbox.my.site.com/itsm/s/login/';
    const username =
      process.env.APP_USERNAME || 'jithinportaluser@milestone.tech.prod.itsmcopy';
    const password = process.env.APP_PASSWORD || 'Jithinjose@itsm3';

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const usernameField = page.getByPlaceholder('Username');
    await usernameField.waitFor({ state: 'visible', timeout: 30000 });
    await usernameField.fill(username);
    await page.getByPlaceholder('Password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.waitForLoadState('domcontentloaded', { timeout: 60000 });
    await page.waitForTimeout(5000);
  });

  /**
   * TC-63 / TC-66: Happy Path E2E — Verify successful incident creation with all mandatory fields
   * Covers the core acceptance criterion from WI-58.
   */
  test(
    'should create incident successfully with all mandatory fields @smoke @p0 @e2e @Incident1',
    async ({ incidentCreatePage }) => {
      // Arrange — navigate to Create Incident form
      await incidentCreatePage.navigate();

      // Act — fill all mandatory fields and submit
      await incidentCreatePage.submitIncident(incidentData);

      // Assert — unique Incident Number is generated and displayed
      await expect(incidentCreatePage.incidentNumberText).toBeVisible({ timeout: 25000 });
      const incidentNumber = await incidentCreatePage.getIncidentNumber();
      expect(incidentNumber).toMatch(/INC-\d+/);

      console.log(`✅ Incident created successfully: ${incidentNumber}`);
    }
  );
});
