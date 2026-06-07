# 🎭 Playwright TypeScript Test Automation Framework

A production-ready test automation framework using **Playwright + TypeScript** with:
- **Page Object Model (POM)** for all UI interactions
- **REST API client** with full CRUD support
- **Custom fixtures** for dependency injection
- **Rich assertion helpers** for UI and API
- **Multi-browser support**: Chromium, Firefox, WebKit
- **HTML reporting** built-in
- **CI/CD** via GitHub Actions

---

## 📁 Project Structure

```
playwright-ts-framework/
├── config/
│   └── env.config.ts          # Environment configuration loader
├── src/
│   ├── api/
│   │   ├── api-client.ts      # Base REST API client (GET/POST/PUT/PATCH/DELETE)
│   │   ├── endpoints.ts       # Centralised API endpoint constants
│   │   └── services/
│   │       ├── auth.service.ts
│   │       └── users.service.ts
│   ├── components/
│   │   └── header.component.ts  # Reusable UI component
│   ├── data/
│   │   └── test-data.ts       # Static + dynamic test data (faker)
│   ├── fixtures/
│   │   └── base.fixtures.ts   # Custom Playwright fixtures
│   ├── pages/
│   │   ├── base.page.ts       # Base page (ALL generic UI actions)
│   │   ├── login.page.ts      # Login POM
│   │   └── dashboard.page.ts  # Dashboard POM
│   ├── types/
│   │   └── index.ts           # Shared TypeScript interfaces
│   └── utils/
│       ├── assertions.ts      # UIAssertions + ApiAssertions
│       ├── helpers.ts         # Dates, strings, data generators
│       └── logger.ts          # Structured coloured logger
├── tests/
│   ├── ui/
│   │   └── login.spec.ts      # UI test specs
│   ├── api/
│   │   ├── auth.api.spec.ts   # API auth specs
│   │   └── users.api.spec.ts  # API CRUD specs
│   └── e2e/
│       └── login-flow.spec.ts # End-to-end combined specs
├── .env                       # Default env vars (gitignored)
├── .env.dev                   # Dev overrides
├── .env.staging               # Staging overrides
├── playwright.config.ts       # Playwright config (browsers, reporters, timeouts)
└── tsconfig.json
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
npm install
npx playwright install --with-deps
```

### 2. Configure environment

Copy and edit the `.env` file:

```bash
cp .env .env.local
```

Set your values:
```
BASE_URL=https://your-app.com
API_BASE_URL=https://api.your-app.com
USERNAME=your-user
PASSWORD=your-password
API_TOKEN=your-token
```

### 3. Run tests

```bash
# All tests
npm test

# UI tests only
npm run test:ui

# API tests only
npm run test:api

# E2E tests only
npm run test:e2e

# Specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Headed mode (see the browser)
npm run test:headed

# Debug mode
npm run test:debug

# Parallel (4 workers)
npm run test:parallel
```

### 4. View HTML report

```bash
npm run report
```

---

## ✍️ Writing Tests

### UI Test (using fixtures)

```typescript
import { test, expect } from '../../src/fixtures/base.fixtures';

test.describe('My Feature', () => {
  test('should do something', async ({ loginPage, dashboardPage }) => {
    await loginPage.navigate();
    await loginPage.login({ username: 'user', password: 'pass' });
    await dashboardPage.assertDashboardLoaded();
  });
});
```

### API Test

```typescript
import { test, expect } from '../../src/fixtures/base.fixtures';
import { ApiAssertions } from '../../src/utils/assertions';

test('GET /users returns 200', async ({ usersService }) => {
  const response = await usersService.getAll();
  expect(response.status).toBe(200);
  await ApiAssertions.responseTimeBelow(response.responseTime, 2000);
});
```

### Add a new Page Object

```typescript
import { BasePage } from './base.page';

export class MyPage extends BasePage {
  readonly path = '/my-page';

  get myButton() { return this.page.getByRole('button', { name: 'Click me' }); }

  async doSomething(): Promise<void> {
    await this.click(this.myButton);
  }

  async assertLoaded(): Promise<void> {
    await this.assertVisible(this.myButton);
  }
}
```

### Add a new API Service

```typescript
import { ApiClient } from '../api-client';
import { Endpoints } from '../endpoints';

export class ProductsService {
  constructor(private readonly client: ApiClient) {}

  async getAll() { return this.client.get('/products'); }
  async getById(id: number) { return this.client.get(`/products/${id}`); }
  async create(data: unknown) { return this.client.post('/products', data); }
}
```

---

## 🌐 Environment Switching

```bash
# Dev
ENV=dev npm test

# Staging
ENV=staging npm test
```

---

## 🔧 Base Page — Generic UI Actions

`BasePage` provides every common action you need:

| Category | Methods |
|---|---|
| Navigation | `navigate`, `reload`, `goBack`, `goForward` |
| Click | `click`, `doubleClick`, `rightClick`, `forceClick`, `clickIfVisible` |
| Input | `fill`, `type`, `clearAndFill`, `clearInput`, `pressKey`, `uploadFile` |
| Select | `selectByLabel`, `selectByValue`, `selectByIndex`, `getSelectedValue` |
| Checkbox | `check`, `uncheck`, `setCheckbox` |
| Hover/Focus | `hover`, `focus`, `blur`, `scrollIntoView` |
| Scroll | `scrollToTop`, `scrollToBottom`, `scrollTo` |
| Wait | `waitForVisible`, `waitForHidden`, `waitForNavigation`, `waitForNetworkIdle` |
| Get values | `getText`, `getAllTexts`, `getValue`, `getAttribute`, `getCount` |
| State | `isVisible`, `isEnabled`, `isChecked`, `isDisabled` |
| Dialogs | `acceptDialog`, `dismissDialog`, `getDialogMessage` |
| Frames | `getFrame`, `getFrameByIndex` |
| Tabs | `openNewTab`, `switchToNewTab` |
| Network | `mockRoute`, `abortRoute`, `interceptRequest` |
| Table | `getTableRowCount`, `getTableCellText`, `getTableColumnValues` |
| Storage | `setLocalStorage`, `getLocalStorage`, `clearLocalStorage` |
| Cookies | `getCookies`, `clearCookies` |
| Screenshots | `takeScreenshot`, `takeFullPageScreenshot` |
| Script | `executeScript` |

---

## 📊 Assertions

### UIAssertions
`isVisible`, `isHidden`, `isEnabled`, `isDisabled`, `isChecked`, `hasText`, `containsText`, `hasValue`, `hasCount`, `hasClass`, `hasAttribute`, `hasCssProperty`, `pageUrlContains`, `pageUrlEquals`, `pageTitleContains`, `isInViewport`, `isFocused`, `doesNotExist`, `matchesSnapshot`

### ApiAssertions
`statusCode`, `isOk`, `bodyHasKey`, `fieldEquals`, `fieldContains`, `hasHeader`, `isJson`, `arrayLength`, `arrayNotEmpty`, `responseTimeBelow`, `matchesSchema`

---

## ☁️ CI/CD

GitHub Actions pipeline runs on every push/PR with matrix across all three browsers. See `.github/workflows/ci.yml`.

Configure secrets in your repo:
- `BASE_URL`
- `API_BASE_URL`
- `TEST_USERNAME`
- `TEST_PASSWORD`
- `API_TOKEN`
