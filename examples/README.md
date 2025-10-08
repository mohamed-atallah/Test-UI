# Configuration Examples

This directory contains example configurations for different authentication scenarios.

## Quick Copy

To use an example configuration:

```bash
# Copy config files
cp examples/email-auth/test.config.json config/
cp examples/email-auth/selectors.json config/

# Update .env with credentials
# Then run tests
npm test
```

---

## Available Examples

### 📧 Email + Password Authentication

**Use case:** Standard login with email and password

**Files:** `examples/email-auth/`

**Features:**
- Email + password login
- No OTP required
- Multiple authenticated pages

**Setup:**
```bash
cp examples/email-auth/*.json config/
```

Update `.env`:
```bash
AUTH_METHOD=email
LOGIN_IDENTIFIER=user@example.com
LOGIN_PASSWORD=yourpassword
```

---

### 📱 Phone Number Authentication

**Use case:** Phone-based login with OTP

**Files:** `examples/phone-auth/`

**Features:**
- Phone number login
- OTP verification required
- Multiple OTP input boxes supported

**Setup:**
```bash
cp examples/phone-auth/*.json config/
```

Update `.env`:
```bash
AUTH_METHOD=phone
LOGIN_IDENTIFIER=1234567890
LOGIN_OTP=123456
```

---

### 🌐 No Authentication (Public Pages)

**Use case:** Testing public pages without login

**Files:** `examples/no-auth/`

**Features:**
- No authentication required
- Test public pages only
- Homepage, about, contact, pricing

**Setup:**
```bash
cp examples/no-auth/test.config.json config/
```

No credentials needed in `.env`

---

## Customizing Examples

Each example is a starting point. Customize for your needs:

### 1. Update URLs

Edit `config/test.config.json`:
```json
"environments": {
  "staging": {
    "baseUrl": "https://YOUR-STAGING-URL.com"
  }
}
```

### 2. Add Pages

```json
"pages": [
  {
    "name": "yourpage",
    "url": "/yourpage",
    "designImage": "yourpage-design.png"
  }
]
```

### 3. Update Selectors

Edit `config/selectors.json`:
```json
{
  "login": {
    "email": {
      "emailInput": "YOUR_EMAIL_SELECTOR",
      "passwordInput": "YOUR_PASSWORD_SELECTOR",
      "submitButton": "YOUR_SUBMIT_SELECTOR"
    }
  }
}
```

### 4. Validate

```bash
npm run validate-selectors
```

---

## Creating Your Own

Don't see your use case? Create custom config:

```bash
# Start with setup wizard
npm run setup

# Or copy closest example and modify
cp examples/email-auth/*.json config/
# Edit config/test.config.json
# Edit config/selectors.json
```

---

## Example Configurations Explained

### Email Authentication

**When to use:**
- Traditional email + password login
- Most common web applications
- May or may not have OTP

**Config highlights:**
```json
"authentication": {
  "method": "email",
  "loginUrl": "/login",
  "otpRequired": false
}
```

**Selectors:**
```json
"login": {
  "email": {
    "emailInput": "input[type='email']",
    "passwordInput": "input[type='password']",
    "submitButton": "button[type='submit']"
  }
}
```

---

### Phone Authentication

**When to use:**
- Mobile-first applications
- Banking/financial apps
- Apps with SMS verification

**Config highlights:**
```json
"authentication": {
  "method": "phone",
  "loginUrl": "/auth/login",
  "otpRequired": true,
  "otpUrl": "/auth/verify-otp"
}
```

**Selectors:**
```json
"login": {
  "phone": {
    "phoneInput": "input[type='tel']",
    "submitButton": "button[type='submit']"
  }
},
"otp": {
  "inputs": "input[type='number'][aria-label*='OTP']",
  "submitButton": "button[type='submit']"
}
```

---

### No Authentication

**When to use:**
- Marketing websites
- Public documentation
- Landing pages
- Blogs

**Config highlights:**
```json
"authentication": {
  "method": "none"
}
```

No selectors needed!

---

## Tips

✅ **Start with an example** - Easier than from scratch
✅ **Validate selectors** - Run `npm run validate-selectors`
✅ **Test one page first** - Verify setup works
✅ **Add pages incrementally** - Build test suite gradually
✅ **Keep examples updated** - Document custom configs

---

## Need Help?

- **Setup wizard**: `npm run setup`
- **Validate selectors**: `npm run validate-selectors`
- **Docs**: See `docs/QUICK_START.md`
- **Main README**: See `README.md`
