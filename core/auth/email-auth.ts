/**
 * Email + Password authentication
 */

import { Page } from '@playwright/test';
import { Credentials, EmailLoginSelector } from '../../config/types';
import { AuthConfig, waitForNavigation } from './base-auth';

/**
 * Perform email-based login
 */
export async function performEmailLogin(
  page: Page,
  credentials: Credentials,
  selectors: EmailLoginSelector,
  config: AuthConfig
): Promise<void> {
  console.log('🔐 Performing email-based login...');

  await page.goto(config.loginUrl, { timeout: 60000 });
  await page.waitForLoadState('domcontentloaded');

  console.log('📝 Filling in email and password...');

  await page.waitForSelector(selectors.emailInput, { timeout: 10000 });

  const emailInput = page.locator(selectors.emailInput).first();
  const passwordInput = page.locator(selectors.passwordInput).first();

  await emailInput.clear();
  await emailInput.fill(credentials.identifier);

  if (credentials.password) {
    await passwordInput.clear();
    await passwordInput.fill(credentials.password);
  } else {
    throw new Error('Password is required for email authentication');
  }

  console.log(`   ✓ Entered email: ${credentials.identifier}`);
  console.log(`   ✓ Entered password`);

  console.log('✅ Submitting login form...');

  const submitButton = page.locator(selectors.submitButton).first();
  await submitButton.click();

  // Wait for either OTP page or dashboard
  const expectedUrl = config.otpUrl || config.dashboardUrl;
  await waitForNavigation(page, expectedUrl, 10000);

  console.log('✓ Email login submitted successfully');
}
