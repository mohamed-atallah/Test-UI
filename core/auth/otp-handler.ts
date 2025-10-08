/**
 * OTP (One-Time Password) handler
 */

import { Page } from '@playwright/test';
import * as readline from 'readline';
import { OTPSelector } from '../../config/types';
import { waitForNavigation } from './base-auth';

/**
 * Handle OTP input and submission
 */
export async function handleOTP(
  page: Page,
  selectors: OTPSelector,
  otp?: string,
  dashboardUrl?: string
): Promise<void> {
  console.log('🔢 Handling OTP verification...');

  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(500);

  let otpCode = otp;

  if (!otpCode) {
    otpCode = await promptForOTP();
  }

  console.log('📝 Entering OTP code...');

  // Wait for OTP input fields to appear
  await page.waitForSelector(selectors.inputs, { timeout: 10000 });

  const otpInputs = page.locator(selectors.inputs);
  const inputCount = await otpInputs.count();

  console.log(`   Found ${inputCount} OTP input box(es)`);

  if (inputCount > 1 && otpCode.length === inputCount) {
    // Multiple separate input boxes (fill each digit)
    for (let i = 0; i < inputCount; i++) {
      const input = otpInputs.nth(i);
      await input.clear();
      await input.fill(otpCode[i]);
      console.log(`   ✓ Filled box ${i + 1} with: ${otpCode[i]}`);
    }
  } else if (inputCount === 1) {
    // Single input field for entire OTP
    const input = otpInputs.first();
    await input.clear();
    await input.fill(otpCode);
    console.log(`   ✓ Filled OTP: ${otpCode}`);
  } else {
    console.log(`   ⚠️  Unexpected: Found ${inputCount} boxes, OTP length: ${otpCode.length}`);
    // Try to fill the first input with the entire OTP
    const input = otpInputs.first();
    await input.clear();
    await input.fill(otpCode);
  }

  console.log('✅ Submitting OTP...');

  const otpSubmitButton = page.locator(selectors.submitButton).first();
  await otpSubmitButton.click();
  console.log('   ✓ Clicked submit button');

  await waitForNavigation(page, dashboardUrl, 10000);

  console.log('✓ OTP verified successfully');
}

/**
 * Prompt user for manual OTP input via terminal
 */
async function promptForOTP(): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question('🔑 Please enter the OTP code: ', (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}
