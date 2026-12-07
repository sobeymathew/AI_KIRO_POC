# Azure DevOps Work Item: 58
# Test Cases: TC-63, TC-64, TC-65, TC-66
# Requirement: Successful Incident Creation with All Mandatory Fields

@smoke @incident
Feature: Incident Creation with Mandatory Fields
  As a Service Desk User
  I want to create an incident by providing all mandatory details
  So that the incident is successfully logged in the system and assigned a unique incident number for tracking

  Background:
    Given the user is logged in to the ITSM portal as a Service Desk User

  @smoke @Incident1
  Scenario: Verify successful incident creation with all mandatory fields
    Given the user navigates to the Incident menu
    When the user selects Create Incident
    And the user enters a valid value in the Requested For field
    And the user selects a valid Urgency value
    And the user selects a valid Category value
    And the user selects a valid Sub Category value
    And the user enters "Test incident for validation" as the Brief Description
    And the user enters "This is a test incident created to verify the creation workflow" as the Detailed Description
    And the user clicks the Submit button
    Then the system should display a success confirmation message
    And a unique Incident Number should be generated and displayed
    And no application errors should be displayed

  @regression @p1
  Scenario: Verify mandatory field validation on incident creation form
    Given the user navigates to the Create Incident form
    When the user leaves all mandatory fields empty and clicks Submit
    Then validation error messages should be displayed for each mandatory field
    And the incident should not be created
    When the user fills in only the Requested For field and clicks Submit
    Then validation errors should still appear for the remaining empty mandatory fields
    When the user fills in all remaining mandatory fields and clicks Submit
    Then the incident should be created successfully with a unique Incident Number

  @regression @p1
  Scenario: Verify Category and Sub Category dependent field behavior
    Given the user navigates to the Create Incident form
    When the user selects a Category value from the Category combobox
    Then the Sub Category field should become available with options relevant to the selected Category
    When the user selects a different Category value
    Then the Sub Category options should update to reflect the newly selected Category
    When the user selects a Sub Category value
    Then the Sub Category field should be populated correctly

  @e2e @p0
  Scenario: E2E full incident creation to confirmation journey
    Given the user is on the ITSM portal dashboard
    When the user clicks on the Incident menu in the navigation
    And the user selects Create Incident
    And the user fills in the Requested For field with a valid user
    And the user selects Urgency "3 - Low"
    And the user selects Category "Network & Connectivity"
    And the user selects Sub Category "VPN"
    And the user enters Brief Description "Test incident for validation"
    And the user enters Detailed Description "This is a test incident created to verify the creation workflow"
    And the user clicks the Submit button
    Then a success confirmation message should be displayed
    And a unique Incident Number matching the pattern "INC-" should be shown on screen
    And no application errors should be present
