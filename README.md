# QA-ShopGuard-Playwright-Framework

A complete **Web UI E2E Automation & Manual QA Portfolio Project** built with **Playwright + TypeScript (Page Object Model)** and a self-contained **E-Commerce System Under Test (SUT)** featuring a toggleable **Bug Mode (`?bugMode=1`)**.

## Key Features
- **Page Object Model (POM) + Custom Fixtures** (`pages/`, `fixtures/testFixtures.ts`)
- **Cross-Viewport Testing**: Desktop Chrome + Mobile Chrome (`Pixel 5`)
- **Black-Box Test Design**: Boundary Value Analysis (BVA), Equivalence Partitioning (EP), Decision Tables
- **Network Interception & API Contract Checks**: `page.route` 500 error mocking + `POST /api/checkout` payload verification
- **Manual QA Artifacts**: Test Plan, Test Cases, RTM, and Jira-style Bug Reports in `docs/`
- **Interactive Bug-Hunt Mode**: Toggle `?bugMode=1` to reproduce 4 real-world e-commerce defects

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Install Chromium for Playwright
npx playwright install chromium

# 3. Run all automated E2E tests (auto-starts local SUT on port 4173)
npm test

# 4. Run only smoke tests
npm run test:smoke

# 5. View HTML test report
npm run report
```

## Demonstrate Bug Detection (`BUG_MODE=1`)
```bash
# Runs the bug-hunt suite against ?bugMode=1 to catch BUG-01..BUG-04
npm run test:bug-hunt
```
(On Windows PowerShell: `$env:BUG_MODE="1"; npx playwright test tests/bug-hunt.spec.ts`)

## Project Structure
```text
├── app/                     # Self-contained Node.js E-Commerce SUT
│   ├── server.js
│   └── public/              # Storefront UI (supports ?bugMode=1)
├── docs/
│   ├── TEST_PLAN.md         # IEEE-style Test Plan
│   ├── TEST_CASES.md        # 15 structured BVA/EP/E2E test cases
│   ├── RTM.md               # Requirements Traceability Matrix
│   ├── BUG_REPORTS.md       # 4 Jira-style bug reports (Severity vs Priority)
│   └── INTERVIEW_QA_PREP.md # Mumbai QA internship resume bullets & Q&A
├── fixtures/
│   └── testFixtures.ts      # Custom Playwright fixtures
├── pages/                   # Page Object Models
├── test-data/               # Centralized test data
├── tests/                   # Playwright test specs
└── playwright.config.ts
```
