# Visual Regression Testing Framework

**A dynamic, configuration-driven framework for visual regression testing with Playwright**

Transform your UI testing workflow with a reusable framework that adapts to any project through simple configuration files. No code changes needed - just configure and test!

---

## ✨ Features

- 🎯 **Fully Configuration-Driven** - No code changes for new projects
- 🔐 **Multi-Auth Support** - Phone, Email, Username, or No Authentication
- 🌍 **Multi-Environment** - Staging, Production, Local, Custom
- 📊 **Comprehensive Reports** - Visual diffs + detailed textual analysis
- 🚀 **Quick Setup** - Interactive wizard gets you testing in minutes
- 🔧 **Selector Validation** - Test selectors before running tests
- 📸 **Auto Screenshot** - Captures failures automatically
- ⚡ **Performance Optimized** - Image caching, parallel execution

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
npx playwright install
```

### 2. Run Setup Wizard

```bash
npm run setup
```

The wizard will guide you through:
- Project configuration
- Environment URLs
- Authentication method
- Pages to test
- Testing thresholds

### 3. Add Design Images

Export your Figma designs as PNG and place them in `design-images/`:

```
design-images/
├── login-design.png
├── dashboard-design.png
└── settings-design.png
```

### 4. Update Credentials

Edit `.env` with your actual credentials:

```bash
LOGIN_IDENTIFIER=your@email.com
LOGIN_PASSWORD=yourpassword
LOGIN_OTP=123456  # if OTP required
```

### 5. Run Tests

```bash
# Run with default environment
npm test

# Run with specific environment
npm run test:staging
npm run test:production
npm run test:local

# Run with UI mode (debugging)
npm run test:ui

# View reports
npm run report
```

---

## 📁 Project Structure

```
visual-regression-framework/
├── config/
│   ├── test.config.json        # Main test configuration
│   ├── selectors.json           # Selector mappings
│   ├── config-loader.ts         # Configuration loader
│   └── types.ts                 # TypeScript interfaces
├── core/
│   ├── auth/
│   │   ├── phone-auth.ts        # Phone authentication
│   │   ├── email-auth.ts        # Email authentication
│   │   ├── username-auth.ts     # Username authentication
│   │   ├── otp-handler.ts       # OTP handling
│   │   └── auth-manager.ts      # Auth orchestration
│   ├── navigation/
│   │   └── page-navigator.ts    # Page navigation
│   └── comparison/
│       ├── image-compare.ts     # Image comparison
│       └── report-generator.ts  # Report generation
├── tests/
│   └── visual-regression.spec.ts # Main test suite
├── scripts/
│   ├── setup-wizard.ts          # Interactive setup
│   └── validate-selectors.ts    # Selector validation
├── design-images/               # Design images from Figma
├── screenshots/                 # Generated screenshots
├── reports/                     # Test reports
├── .env                         # Environment variables
└── package.json
```

---

## ⚙️ Configuration

### Test Configuration (`config/test.config.json`)

```json
{
  "project": {
    "name": "My Project",
    "environment": "staging"
  },
  "environments": {
    "staging": {
      "baseUrl": "https://staging.example.com"
    },
    "production": {
      "baseUrl": "https://example.com"
    }
  },
  "authentication": {
    "method": "email",
    "loginUrl": "/auth/login",
    "otpRequired": false,
    "dashboardUrl": "/dashboard"
  },
  "pages": [
    {
      "name": "login",
      "url": "/auth/login",
      "designImage": "login-design.png",
      "skipAuth": true
    },
    {
      "name": "dashboard",
      "url": "/dashboard",
      "designImage": "dashboard-design.png"
    }
  ],
  "testing": {
    "threshold": 0.05,
    "pixelmatchThreshold": 0.1,
    "captureScreenshotOnFailure": true,
    "retries": 2
  }
}
```

### Selector Configuration (`config/selectors.json`)

```json
{
  "login": {
    "email": {
      "emailInput": "input[type='email']",
      "passwordInput": "input[type='password']",
      "submitButton": "button[type='submit']"
    }
  },
  "otp": {
    "inputs": "input[type='number']",
    "submitButton": "button[type='submit']"
  }
}
```

---

## 🔐 Authentication Methods

### Email + Password

```json
"authentication": {
  "method": "email",
  "loginUrl": "/auth/login"
}
```

```bash
# .env
AUTH_METHOD=email
LOGIN_IDENTIFIER=user@example.com
LOGIN_PASSWORD=password123
```

### Phone Number

```json
"authentication": {
  "method": "phone",
  "loginUrl": "/auth/login",
  "otpRequired": true
}
```

```bash
# .env
AUTH_METHOD=phone
LOGIN_IDENTIFIER=1234567890
LOGIN_OTP=123456
```

### Username + Password

```json
"authentication": {
  "method": "username",
  "loginUrl": "/auth/login"
}
```

```bash
# .env
AUTH_METHOD=username
LOGIN_IDENTIFIER=myusername
LOGIN_PASSWORD=password123
```

### No Authentication

```json
"authentication": {
  "method": "none"
}
```

---

## 🌍 Multi-Environment Testing

### Switch Environments

```bash
# Test staging
npm run test:staging

# Test production
npm run test:production

# Test local
npm run test:local

# Or use environment variable
TEST_ENVIRONMENT=staging npm test
```

### Add Custom Environment

```json
"environments": {
  "qa": {
    "baseUrl": "https://qa.example.com"
  }
}
```

```bash
TEST_ENVIRONMENT=qa npm test
```

---

## 🛠️ Available Commands

```bash
# Setup and Configuration
npm run setup                 # Run setup wizard
npm run validate-selectors    # Test selectors on live pages

# Testing
npm test                      # Run all tests (default environment)
npm run test:staging         # Test staging environment
npm run test:production      # Test production environment
npm run test:local           # Test local environment
npm run test:ui              # Run with Playwright UI
npm run test:headed          # Run in headed mode (visible browser)
npm run test:debug           # Debug mode

# Reports and Cleanup
npm run report               # View HTML test report
npm run clean                # Clean generated files
```

---

## 📊 Test Reports

Each test generates:

1. **Screenshots**
   - `*-actual.png` - Screenshot from live page
   - `*-diff.png` - Visual differences (highlighted in red)
   - `*-comparison.png` - Side-by-side comparison

2. **Textual Report** (`*-report.txt`)
   - Overall statistics
   - Region-by-region breakdown (9-zone grid)
   - Issue categorization (Layout, Size, Color, Spacing, Element)
   - Severity levels (Critical, High, Medium, Low)
   - Actionable recommendations

---

## 🎨 Best Practices

### Design Images
- Export from Figma as PNG at 1x scale
- Match viewport size in test config
- Use descriptive filenames
- Commit to version control

### Selectors
- Use data-testid attributes when possible
- Validate selectors before running tests: `npm run validate-selectors`
- Use multiple selector strategies for robustness

### Thresholds
- Start with 5% (0.05) and adjust based on needs
- Lower threshold = stricter comparison
- Higher threshold = more tolerance

### Environments
- Test staging before production
- Use consistent test data across environments
- Validate selectors per environment if UI differs

---

## 🔧 Customization

### Add New Pages

1. Update `config/test.config.json`:

```json
"pages": [
  {
    "name": "newpage",
    "url": "/newpage",
    "designImage": "newpage-design.png",
    "viewport": { "width": 1920, "height": 1080 },
    "waitForSelector": ".page-loaded"
  }
]
```

2. Export design image to `design-images/newpage-design.png`

3. Run tests: `npm test`

### Custom Selectors

Update `config/selectors.json` with your app's selectors:

```json
{
  "login": {
    "email": {
      "emailInput": "[data-testid='email-input']",
      "passwordInput": "[data-testid='password-input']",
      "submitButton": "[data-testid='login-button']"
    }
  }
}
```

---

## 🐛 Troubleshooting

### Selectors Not Found
```bash
npm run validate-selectors
```
Opens browser to test each selector interactively.

### Authentication Fails
1. Check credentials in `.env`
2. Verify selectors in `config/selectors.json`
3. Run with headed mode: `npm run test:headed`

### Visual Tests Failing
- Check threshold in `config/test.config.json`
- Review diff images in `screenshots/`
- Read detailed reports in `reports/`

### Clear Saved Auth
```bash
npm run clean
```

---

## 📚 Examples

See `examples/` directory for:
- Phone authentication setup
- Email authentication setup
- No authentication (public pages)
- Multi-page complex flows

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📄 License

MIT

---

## 🆘 Support

- **Getting Started**: See `GETTING_STARTED.md` for setup checklist
- **Examples**: See `examples/` directory for configuration templates
- **Issues**: Report bugs or request features on GitHub

---

**Built with ❤️ using Playwright and TypeScript**
