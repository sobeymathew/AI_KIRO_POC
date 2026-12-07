import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object for the Incident Creation form.
 * Flow: Incident menu → Create Incident → Fill Form → Submit → Incident Number
 *
 * Azure DevOps Work Item: 58
 * Test Cases: TC-63, TC-64, TC-65, TC-66
 * Feature: src/test-case-management/features/istm/incident-creation.feature
 * Object Repo: src/playwright/object-repository/pages/incident-create-page.repo.json
 * Verified: 2026-12-07 via Playwright MCP healer (itsmcopy sandbox)
 */
export class IncidentCreatePage extends BasePage {
  // --- Navigation (verified) ---
  readonly incidentNavLink: Locator;
  readonly createIncidentLink: Locator;

  // --- Form Fields (verified) ---
  readonly requestedFor: Locator;
  readonly urgency: Locator;
  readonly categoryButton: Locator;
  readonly subCategoryButton: Locator;
  readonly briefDescription: Locator;
  readonly detailedDescription: Locator;

  // --- Buttons ---
  readonly submitButton: Locator;

  // --- Feedback (verified) ---
  readonly incidentNumberText: Locator;

  constructor(page: Page) {
    super(page);

    // Navigation — verified locators
    this.incidentNavLink = page.locator("a[href='/itsm/s/My-Incidents']");
    this.createIncidentLink = page.locator("a:has-text('Create Incident')");

    // Form fields — all verified via Playwright MCP healer (2026-12-07)
    // Requested For is a lookup combobox — auto-populated with the logged-in user
    this.requestedFor = page.locator('[aria-label="Requested For"]');
    // Urgency is a native <select> dropdown
    this.urgency = page.locator('select[name="Urgency"]');
    // Category and Sub Category are Lightning comboboxes — click trigger button then [data-value]
    // Use .first() to avoid strict mode violation (button + listbox div both have aria-label)
    this.categoryButton = page.locator('[aria-label="Category"]').first();
    this.subCategoryButton = page.locator('[aria-label="Sub Category"]').first();
    // Description fields
    this.briefDescription = page.locator('input[name="Briefly_describe_your_issue_or_request"]');
    this.detailedDescription = page.locator('textarea');

    // Submit button
    this.submitButton = page.locator('button:has-text("Submit")');

    // Success feedback — generated Incident Number (e.g. INC-000001532)
    this.incidentNumberText = page.getByText(/INC-\d+/);
  }

  /**
   * Navigate: Incident menu → Create Incident form
   */
  async navigate(): Promise<void> {
    this.logger.info('Waiting for Incident nav link to be visible');
    // Salesforce LWC can take time to render the navigation after login
    await this.incidentNavLink.waitFor({ state: 'visible', timeout: 30000 });

    this.logger.info('Clicking Incident nav menu');
    await this.incidentNavLink.click();
    await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 });
    await this.page.waitForTimeout(2000);

    this.logger.info('Clicking Create Incident');
    await this.createIncidentLink.waitFor({ state: 'visible', timeout: 15000 });
    await this.createIncidentLink.click();
    await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 });
    await this.page.waitForTimeout(3000);
  }

  /**
   * Select Urgency from the native dropdown
   * @param urgency - e.g. 'Low – Productivity not impacted'
   */
  async selectUrgency(urgency: string): Promise<void> {
    this.logger.info(`Selecting Urgency: ${urgency}`);
    await this.urgency.selectOption({ label: urgency });
  }

  /**
   * Select Category from the Lightning combobox
   * @param category - e.g. 'Network & Connectivity'
   */
  async selectCategory(category: string): Promise<void> {
    this.logger.info(`Selecting Category: ${category}`);
    await this.categoryButton.click();
    await this.page.waitForTimeout(500);
    await this.page.locator(`[data-value="${category}"]`).click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Select Sub Category from the Lightning combobox.
   * Must be called AFTER selectCategory.
   * @param subCategory - e.g. 'VPN / ZTNA'
   */
  async selectSubCategory(subCategory: string): Promise<void> {
    this.logger.info(`Selecting Sub Category: ${subCategory}`);
    await this.subCategoryButton.click();
    await this.page.waitForTimeout(500);
    await this.page.locator(`[data-value="${subCategory}"]`).click();
    await this.page.waitForTimeout(500);
  }

  /**
   * Fill the Brief Description field (min 20 chars)
   */
  async fillBriefDescription(text: string): Promise<void> {
    this.logger.info('Filling Brief Description');
    await this.briefDescription.fill(text);
  }

  /**
   * Fill the Detailed Description textarea (min 20 chars, max 1000)
   */
  async fillDetailedDescription(text: string): Promise<void> {
    this.logger.info('Filling Detailed Description');
    await this.detailedDescription.fill(text);
  }

  /**
   * Click the Submit button
   */
  async submit(): Promise<void> {
    this.logger.info('Submitting incident form');
    await this.submitButton.click();
  }

  /**
   * Fill all mandatory fields and submit the incident form
   */
  async submitIncident(data: IncidentFormData): Promise<void> {
    this.logger.info('Submitting incident with all mandatory fields');
    await this.selectUrgency(data.urgency);
    await this.selectCategory(data.category);
    await this.selectSubCategory(data.subCategory);
    await this.fillBriefDescription(data.briefDescription);
    await this.fillDetailedDescription(data.detailedDescription);
    await this.submit();
  }

  /**
   * Get the generated Incident Number (e.g. INC-000001532)
   */
  async getIncidentNumber(): Promise<string> {
    await this.incidentNumberText.waitFor({ state: 'visible', timeout: 20000 });
    return (await this.incidentNumberText.textContent()) ?? '';
  }
}

/** Incident form data interface */
export interface IncidentFormData {
  urgency: string;
  category: string;
  subCategory: string;
  briefDescription: string;
  detailedDescription: string;
}
