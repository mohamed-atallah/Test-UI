/**
 * Global setup for Playwright tests
 * Handles authentication before all tests run
 */

import { chromium, FullConfig } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { loadTestConfig, loadSelectorsConfig, getCredentials } from './config/config-loader';
import { completeLoginFlow } from './core/auth/auth-manager';
import { isAuthStateValid } from './core/auth/base-auth';

// Load environment variables from .env file
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        process.env[key.trim()] = valueParts.join('=').trim();
      }
    }
  });
}

const STORAGE_STATE_PATH = path.join(__dirname, 'auth/storageState.json');

/**
 * Global setup that runs once before all tests
 * Handles authentication and saves the state for reuse
 */
async function globalSetup(config: FullConfig) {
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('🔧 Running Global Setup - Authentication');
  console.log('═══════════════════════════════════════════════════════\n');

  // Load configurations
  const testConfig = loadTestConfig();
  const selectors = loadSelectorsConfig();

  // Skip authentication if method is 'none'
  if (testConfig.authentication.method === 'none') {
    console.log('✅ No authentication required - skipping login\n');
    console.log('═══════════════════════════════════════════════════════\n');
    return;
  }

  // Check if we already have a valid authentication state
  if (isAuthStateValid(STORAGE_STATE_PATH)) {
    console.log('✅ Valid authentication state found - skipping login\n');
    console.log('═══════════════════════════════════════════════════════\n');
    return;
  }

  console.log('🔐 No valid authentication state found - performing login...\n');

  // Get baseURL from config
  const envName = process.env.TEST_ENVIRONMENT || testConfig.project.environment;
  const environment = testConfig.environments[envName];

  if (!environment) {
    throw new Error(`Environment '${envName}' not found in configuration`);
  }

  // Launch browser for authentication
  const browser = await chromium.launch({
    headless: process.env.HEADLESS !== 'false',
  });

  const context = await browser.newContext({
    viewport: { width: 1512, height: 982 },
    baseURL: environment.baseUrl,
  });

  const page = await context.newPage();

  try {
    // Get credentials from environment
    const credentials = getCredentials();

    // Perform complete login flow
    await completeLoginFlow(page, context, testConfig, selectors, credentials, STORAGE_STATE_PATH);

    console.log('✅ Authentication completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Authentication failed:', error);
    throw error;
  } finally {
    await browser.close();
  }

  console.log('═══════════════════════════════════════════════════════\n');
}

export default globalSetup;
