#!/usr/bin/env ts-node
/**
 * Interactive setup wizard for Visual Regression Framework
 * Guides user through creating configuration files
 */

import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function main() {
  console.log('\n╔═══════════════════════════════════════════════════════╗');
  console.log('║   Visual Regression Framework - Setup Wizard         ║');
  console.log('╚═══════════════════════════════════════════════════════╝\n');

  console.log('This wizard will help you configure your testing project.\n');

  // Project information
  console.log('📋 PROJECT INFORMATION\n');
  const projectName = await question('Project name: ');
  const defaultEnv = await question('Default environment (staging/production/local) [staging]: ');

  // Environments
  console.log('\n🌍 ENVIRONMENTS\n');
  const stagingUrl = await question('Staging URL: ');
  const productionUrl = await question('Production URL (optional): ');
  const localUrl = await question('Local URL (optional) [http://localhost:3000]: ');

  // Authentication
  console.log('\n🔐 AUTHENTICATION\n');
  const authMethod = await question('Auth method (phone/email/username/none) [email]: ');
  const loginUrl = await question('Login page URL [/auth/login]: ');

  let otpRequired = 'no';
  let otpUrl = '';
  if (authMethod !== 'none') {
    otpRequired = await question('Requires OTP? (yes/no) [no]: ');
    if (otpRequired.toLowerCase() === 'yes') {
      otpUrl = await question('OTP page URL [/auth/verify-otp]: ');
    }
  }

  const dashboardUrl = await question('Dashboard URL after login [/dashboard]: ');

  // Pages to test
  console.log('\n📄 PAGES TO TEST\n');
  const pages: any[] = [];

  // Login page (if auth is not none)
  if (authMethod !== 'none') {
    pages.push({
      name: 'login',
      url: loginUrl || '/auth/login',
      designImage: 'login-design.png',
      skipAuth: true,
    });
  }

  // Dashboard page
  pages.push({
    name: 'dashboard',
    url: dashboardUrl || '/dashboard',
    designImage: 'dashboard-design.png',
  });

  let addMore = await question('Add another page? (yes/no) [no]: ');
  while (addMore.toLowerCase() === 'yes') {
    const pageName = await question('  Page name: ');
    const pageUrl = await question('  Page URL: ');
    const designImage = await question(`  Design image filename [${pageName}-design.png]: `);

    pages.push({
      name: pageName,
      url: pageUrl,
      designImage: designImage || `${pageName}-design.png`,
    });

    addMore = await question('Add another page? (yes/no) [no]: ');
  }

  // Testing configuration
  console.log('\n⚙️  TESTING SETTINGS\n');
  const threshold = await question('Allowed difference threshold (0-1) [0.05]: ');

  // Generate test.config.json
  const testConfig = {
    project: {
      name: projectName || 'My Visual Testing Project',
      environment: defaultEnv || 'staging',
    },
    environments: {
      staging: {
        baseUrl: stagingUrl,
      },
      ...(productionUrl && {
        production: {
          baseUrl: productionUrl,
        },
      }),
      ...(localUrl && {
        local: {
          baseUrl: localUrl || 'http://localhost:3000',
        },
      }),
    },
    authentication: {
      method: authMethod || 'email',
      loginUrl: loginUrl || '/auth/login',
      otpRequired: otpRequired.toLowerCase() === 'yes',
      ...(otpUrl && { otpUrl }),
      dashboardUrl: dashboardUrl || '/dashboard',
    },
    pages,
    testing: {
      threshold: parseFloat(threshold || '0.05'),
      pixelmatchThreshold: 0.1,
      captureScreenshotOnFailure: true,
      retries: 2,
      timeout: 120000,
    },
  };

  // Generate selectors.json
  const selectors = {
    login: {},
    ...(otpRequired.toLowerCase() === 'yes' && {
      otp: {
        inputs: 'input[type="number"]',
        submitButton: 'button[type="submit"]',
      },
    }),
  };

  if (authMethod === 'phone') {
    selectors.login = {
      phone: {
        phoneInput: 'input[type="tel"]',
        submitButton: 'button[type="submit"]',
      },
    };
  } else if (authMethod === 'email') {
    selectors.login = {
      email: {
        emailInput: 'input[type="email"]',
        passwordInput: 'input[type="password"]',
        submitButton: 'button[type="submit"]',
      },
    };
  } else if (authMethod === 'username') {
    selectors.login = {
      username: {
        usernameInput: 'input[name="username"]',
        passwordInput: 'input[type="password"]',
        submitButton: 'button[type="submit"]',
      },
    };
  }

  // Save configuration files
  const configDir = path.join(process.cwd(), 'config');
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(configDir, 'test.config.json'),
    JSON.stringify(testConfig, null, 2)
  );

  fs.writeFileSync(
    path.join(configDir, 'selectors.json'),
    JSON.stringify(selectors, null, 2)
  );

  // Generate .env file
  let envContent = `# Visual Regression Framework Configuration\n\n`;
  envContent += `PROJECT_CONFIG=config/test.config.json\n`;
  envContent += `SELECTORS_CONFIG=config/selectors.json\n`;
  envContent += `TEST_ENVIRONMENT=${defaultEnv || 'staging'}\n`;
  envContent += `AUTH_METHOD=${authMethod || 'email'}\n\n`;
  envContent += `# Credentials (update with your actual credentials)\n`;

  if (authMethod === 'phone') {
    envContent += `LOGIN_IDENTIFIER=1234567890\n`;
  } else if (authMethod === 'email') {
    envContent += `LOGIN_IDENTIFIER=user@example.com\n`;
    envContent += `LOGIN_PASSWORD=password123\n`;
  } else if (authMethod === 'username') {
    envContent += `LOGIN_IDENTIFIER=myusername\n`;
    envContent += `LOGIN_PASSWORD=password123\n`;
  }

  if (otpRequired.toLowerCase() === 'yes') {
    envContent += `LOGIN_OTP=123456\n`;
  }

  envContent += `\nHEADLESS=true\n`;

  fs.writeFileSync(path.join(process.cwd(), '.env'), envContent);

  // Summary
  console.log('\n✅ SETUP COMPLETE!\n');
  console.log('📁 Generated files:');
  console.log('   ✓ config/test.config.json');
  console.log('   ✓ config/selectors.json');
  console.log('   ✓ .env\n');
  console.log('📋 Next steps:');
  console.log('   1. Update credentials in .env file');
  console.log('   2. Export design images from Figma to design-images/ folder:');
  pages.forEach(page => {
    console.log(`      - ${page.designImage}`);
  });
  console.log('   3. Run tests: npm test\n');

  rl.close();
}

main().catch(console.error);
