/**
 * Phone-based authentication
 */

import { Page } from '@playwright/test';
import { Credentials, PhoneLoginSelector } from '../../config/types';
import { AuthConfig, waitForNavigation } from './base-auth';

/**
 * Perform phone-based login
 */
export async function performPhoneLogin(
  page: Page,
  credentials: Credentials,
  selectors: PhoneLoginSelector,
  config: AuthConfig
): Promise<void> {
  console.log('🔐 Performing phone-based login...');

  await page.goto(config.loginUrl, { timeout: 60000 });
  await page.waitForLoadState('domcontentloaded');

  console.log('📝 Filling in phone number...');

  await page.waitForSelector(selectors.phoneInput, { timeout: 10000 });
  const phoneInput = page.locator(selectors.phoneInput).first();

  await phoneInput.clear();
  await phoneInput.fill(credentials.identifier);

  console.log(`   ✓ Entered phone: ${credentials.identifier}`);

  console.log('✅ Submitting phone number...');

  const submitButton = page.locator(selectors.submitButton).first();
  await submitButton.click();

  await waitForNavigation(page, config.otpUrl, 10000);

  console.log('✓ Phone login submitted successfully');
}
