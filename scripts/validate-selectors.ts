#!/usr/bin/env ts-node
/**
 * Selector Validation Tool
 * Tests if configured selectors exist on live pages
 */

import { chromium } from '@playwright/test';
import { loadTestConfig, loadSelectorsConfig, getCurrentEnvironment } from '../config/config-loader';

async function validateSelectors() {
  console.log('\n╔═══════════════════════════════════════════════════════╗');
  console.log('║        Selector Validation Tool                      ║');
  console.log('╚═══════════════════════════════════════════════════════╝\n');

  const config = loadTestConfig();
  const selectors = loadSelectorsConfig();
  const environment = getCurrentEnvironment(config);

  console.log(`🌍 Environment: ${environment.name}`);
  console.log(`🔗 Base URL: ${environment.config.baseUrl}\n`);

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    baseURL: environment.config.baseUrl,
  });
  const page = await context.newPage();

  let totalChecks = 0;
  let passedChecks = 0;
  let failedChecks = 0;

  // Validate login selectors
  if (config.authentication.method !== 'none') {
    console.log('🔐 Validating Login Selectors...\n');

    try {
      await page.goto(config.authentication.loginUrl, { timeout: 30000 });
      await page.waitForLoadState('domcontentloaded');

      const authMethod = config.authentication.method;
      const loginSelectors = selectors.login[authMethod];

      if (!loginSelectors) {
        console.log(`   ❌ No selectors configured for ${authMethod} authentication\n`);
        failedChecks++;
      } else {
        for (const [field, selector] of Object.entries(loginSelectors)) {
          totalChecks++;
          try {
            const element = await page.locator(selector as string).first();
            const isVisible = await element.isVisible({ timeout: 5000 });

            if (isVisible) {
              console.log(`   ✅ ${field}: ${selector}`);
              passedChecks++;
            } else {
              console.log(`   ⚠️  ${field}: ${selector} (exists but not visible)`);
              passedChecks++;
            }
          } catch (error) {
            console.log(`   ❌ ${field}: ${selector} (not found)`);
            failedChecks++;
          }
        }
      }
    } catch (error) {
      console.log(`   ❌ Could not load login page: ${error.message}\n`);
    }
  }

  // Validate OTP selectors
  if (config.authentication.otpRequired && selectors.otp) {
    console.log('\n🔢 Validating OTP Selectors...\n');
    console.log('   ⚠️  Note: OTP page validation requires manual navigation');
    console.log('   Please complete login to reach OTP page, then press Enter...\n');

    await new Promise(resolve => {
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });
      rl.question('', () => {
        rl.close();
        resolve(null);
      });
    });

    for (const [field, selector] of Object.entries(selectors.otp)) {
      totalChecks++;
      try {
        const element = await page.locator(selector as string).first();
        const isVisible = await element.isVisible({ timeout: 5000 });

        if (isVisible) {
          console.log(`   ✅ ${field}: ${selector}`);
          passedChecks++;
        } else {
          console.log(`   ⚠️  ${field}: ${selector} (exists but not visible)`);
          passedChecks++;
        }
      } catch (error) {
        console.log(`   ❌ ${field}: ${selector} (not found)`);
        failedChecks++;
      }
    }
  }

  // Validate page selectors
  console.log('\n📄 Validating Page Selectors...\n');

  for (const pageConfig of config.pages) {
    if (pageConfig.waitForSelector) {
      console.log(`   Checking ${pageConfig.name}...`);
      totalChecks++;

      try {
        await page.goto(pageConfig.url, { timeout: 30000 });
        await page.waitForLoadState('domcontentloaded');

        const element = await page.locator(pageConfig.waitForSelector).first();
        const isVisible = await element.isVisible({ timeout: 5000 });

        if (isVisible) {
          console.log(`   ✅ ${pageConfig.name}: ${pageConfig.waitForSelector}`);
          passedChecks++;
        } else {
          console.log(`   ⚠️  ${pageConfig.name}: ${pageConfig.waitForSelector} (exists but not visible)`);
          passedChecks++;
        }
      } catch (error) {
        console.log(`   ❌ ${pageConfig.name}: ${pageConfig.waitForSelector} (not found)`);
        failedChecks++;
      }
    }
  }

  await browser.close();

  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('📊 VALIDATION SUMMARY');
  console.log('═'.repeat(60));
  console.log(`Total checks: ${totalChecks}`);
  console.log(`✅ Passed: ${passedChecks}`);
  console.log(`❌ Failed: ${failedChecks}`);

  if (failedChecks > 0) {
    console.log('\n⚠️  Some selectors failed validation.');
    console.log('   Please update config/selectors.json with correct selectors.\n');
    process.exit(1);
  } else {
    console.log('\n✅ All selectors validated successfully!\n');
  }
}

validateSelectors().catch(console.error);
