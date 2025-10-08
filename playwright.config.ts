import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

// Load environment variables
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

// Load test configuration to get baseURL
let baseURL = 'http://localhost:3000'; // Default fallback
try {
  const configPath = process.env.PROJECT_CONFIG || path.join(__dirname, 'config', 'test.config.json');
  if (fs.existsSync(configPath)) {
    const testConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    const envName = process.env.TEST_ENVIRONMENT || testConfig.project?.environment || 'staging';
    if (testConfig.environments && testConfig.environments[envName]) {
      baseURL = testConfig.environments[envName].baseUrl;
    }
  }
} catch (error) {
  console.warn('Could not load test config for baseURL, using default');
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: 'html',
  timeout: 120000, // 2 minutes per test

  // Global setup for authentication
  globalSetup: require.resolve('./global-setup'),

  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    navigationTimeout: 30000,
    actionTimeout: 10000,

    // Use saved authentication state for all tests
    storageState: path.join(__dirname, 'auth/storageState.json'),
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        headless: process.env.HEADLESS !== 'false',
      },
    },
  ],
});
