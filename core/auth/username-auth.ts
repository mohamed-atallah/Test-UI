/**
 * Username + Password authentication
 */

import { Page } from '@playwright/test';
import { Credentials, UsernameLoginSelector } from '../../config/types';
import { AuthConfig, waitForNavigation } from './base-auth';

/**
 * Perform username-based login
 */
export async function performUsernameLogin(
  page: Page,
  credentials: Credentials,
  selectors: UsernameLoginSelector,
  config: AuthConfig
): Promise<void> {
  console.log('🔐 Performing username-based login...');

  await page.goto(config.loginUrl, { timeout: 60000 });
  await page.waitForLoadState('domcontentloaded');

  console.log('📝 Filling in username and password...');

  await page.waitForSelector(selectors.usernameInput, { timeout: 10000 });

  const usernameInput = page.locator(selectors.usernameInput).first();
  const passwordInput = page.locator(selectors.passwordInput).first();

  await usernameInput.clear();
  await usernameInput.fill(credentials.identifier);

  if (credentials.password) {
    await passwordInput.clear();
    await passwordInput.fill(credentials.password);
  } else {
    throw new Error('Password is required for username authentication');
  }

  console.log(`   ✓ Entered username: ${credentials.identifier}`);
  console.log(`   ✓ Entered password`);

  console.log('✅ Submitting login form...');

  const submitButton = page.locator(selectors.submitButton).first();
  await submitButton.click();

  // Wait for either OTP page or dashboard
  const expectedUrl = config.otpUrl || config.dashboardUrl;
  await waitForNavigation(page, expectedUrl, 10000);

  console.log('✓ Username login submitted successfully');
}
