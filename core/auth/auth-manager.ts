/**
 * Authentication manager
 * Handles authentication based on configured method
 */

import { Page, BrowserContext } from '@playwright/test';
import { TestConfig, SelectorsConfig, Credentials } from '../../config/types';
import { performPhoneLogin } from './phone-auth';
import { performEmailLogin } from './email-auth';
import { performUsernameLogin } from './username-auth';
import { handleOTP } from './otp-handler';
import { saveAuthState, AuthConfig } from './base-auth';

/**
 * Complete login flow based on configuration
 */
export async function completeLoginFlow(
  page: Page,
  context: BrowserContext,
  config: TestConfig,
  selectors: SelectorsConfig,
  credentials: Credentials,
  storageStatePath: string
): Promise<void> {
  console.log('\n🚀 Starting authentication flow...\n');

  const authConfig: AuthConfig = {
    loginUrl: config.authentication.loginUrl,
    otpUrl: config.authentication.otpUrl,
    dashboardUrl: config.authentication.dashboardUrl,
    storageStatePath,
  };

  // Step 1: Perform login based on method
  const authMethod = config.authentication.method;

  if (authMethod === 'none') {
    console.log('✓ No authentication required (skipping login)');
    return;
  }

  switch (authMethod) {
    case 'phone':
      if (!selectors.login.phone) {
        throw new Error('Phone login selectors not configured');
      }
      await performPhoneLogin(page, credentials, selectors.login.phone, authConfig);
      break;

    case 'email':
      if (!selectors.login.email) {
        throw new Error('Email login selectors not configured');
      }
      await performEmailLogin(page, credentials, selectors.login.email, authConfig);
      break;

    case 'username':
      if (!selectors.login.username) {
        throw new Error('Username login selectors not configured');
      }
      await performUsernameLogin(page, credentials, selectors.login.username, authConfig);
      break;

    default:
      throw new Error(`Unsupported authentication method: ${authMethod}`);
  }

  // Step 2: Handle OTP if required
  if (config.authentication.otpRequired) {
    if (!selectors.otp) {
      throw new Error('OTP selectors not configured but OTP is required');
    }
    await handleOTP(page, selectors.otp, credentials.otp, config.authentication.dashboardUrl);
  }

  // Step 3: Wait for dashboard to load
  if (config.authentication.dashboardUrl) {
    console.log('⏳ Waiting for dashboard to load...');
    await page.waitForURL(`**${config.authentication.dashboardUrl}**`, { timeout: 10000 }).catch(() => {
      console.log('⚠️  Dashboard URL not detected, continuing...');
    });
  }

  // Step 4: Save authentication state
  await saveAuthState(context, storageStatePath);

  console.log('\n✅ Authentication flow completed successfully!\n');
}
