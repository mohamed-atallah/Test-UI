/**
 * Base authentication module
 * Provides common authentication functionality
 */

import { Page, BrowserContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { Credentials } from '../../config/types';

export interface AuthConfig {
  loginUrl: string;
  otpUrl?: string;
  dashboardUrl?: string;
  storageStatePath: string;
}

const DEFAULT_STORAGE_PATH = path.join(process.cwd(), 'auth/storageState.json');

/**
 * Save authentication state (cookies, localStorage, sessionStorage)
 */
export async function saveAuthState(
  context: BrowserContext,
  storageStatePath: string = DEFAULT_STORAGE_PATH
): Promise<void> {
  console.log('💾 Saving authentication state...');

  const dir = path.dirname(storageStatePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  await context.storageState({ path: storageStatePath });
  console.log(`✓ Authentication state saved to: ${storageStatePath}`);
}

/**
 * Load authentication state from file
 */
export function loadAuthState(storageStatePath: string = DEFAULT_STORAGE_PATH): any | null {
  if (!fs.existsSync(storageStatePath)) {
    console.log('⚠️  No saved authentication state found');
    return null;
  }

  try {
    const state = JSON.parse(fs.readFileSync(storageStatePath, 'utf-8'));
    console.log('✓ Authentication state loaded successfully');
    return state;
  } catch (error) {
    console.error('❌ Error loading authentication state:', error);
    return null;
  }
}

/**
 * Check if saved authentication state exists and is valid
 */
export function isAuthStateValid(
  storageStatePath: string = DEFAULT_STORAGE_PATH,
  maxAgeHours: number = 24
): boolean {
  if (!fs.existsSync(storageStatePath)) {
    return false;
  }

  try {
    const stats = fs.statSync(storageStatePath);
    const ageInHours = (Date.now() - stats.mtime.getTime()) / (1000 * 60 * 60);

    if (ageInHours > maxAgeHours) {
      console.log(`⚠️  Authentication state expired (${ageInHours.toFixed(1)} hours old)`);
      return false;
    }

    const state = JSON.parse(fs.readFileSync(storageStatePath, 'utf-8'));

    if (!state.cookies || state.cookies.length === 0) {
      console.log('⚠️  Authentication state has no cookies');
      return false;
    }

    return true;
  } catch (error) {
    console.error('❌ Error validating authentication state:', error);
    return false;
  }
}

/**
 * Delete saved authentication state
 */
export function clearAuthState(storageStatePath: string = DEFAULT_STORAGE_PATH): void {
  if (fs.existsSync(storageStatePath)) {
    fs.unlinkSync(storageStatePath);
    console.log('✓ Authentication state cleared');
  }
}

/**
 * Wait for navigation after form submission
 */
export async function waitForNavigation(
  page: Page,
  expectedUrl?: string,
  timeout: number = 10000
): Promise<void> {
  if (expectedUrl) {
    await page.waitForURL(`**${expectedUrl}**`, { timeout }).catch(() => {
      console.log(`⚠️  Expected URL ${expectedUrl} not reached, continuing...`);
    });
  } else {
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
  }
}

/**
 * Get credentials from environment variables
 */
export function getCredentialsFromEnv(): Credentials {
  const identifier = process.env.LOGIN_IDENTIFIER;

  if (!identifier) {
    throw new Error(
      'LOGIN_IDENTIFIER must be set in .env file\n' +
      'Set your email, phone, or username depending on auth method.'
    );
  }

  return {
    identifier,
    password: process.env.LOGIN_PASSWORD,
    otp: process.env.LOGIN_OTP,
  };
}
