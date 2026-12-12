# Mumbai QA / SDET Internship Interview Prep Guide

## 1. How Your Two Projects Complement Each Other
You now have a **full-stack QA portfolio** that covers what Mumbai product startups, fintechs, and IT firms (Andheri, BKC, Lower Parel, Powai) screen for:
1. **`QA-API-DB-Framework-Saud` (Python + pytest)** → Backend API validation, schema checks, and SQL database persistence testing.
2. **`QA-ShopGuard-Playwright-Framework` (TypeScript + Playwright)** → Frontend E2E UI automation, Page Object Model (POM), Boundary Value Analysis (BVA), network mocking, and manual QA documentation (Test Plan, RTM, Bug Reports).

---

## 2. Ready-to-Use Resume Bullet Points (Copy & Customize)
- *Engineered a **Playwright + TypeScript E2E automation framework** using the **Page Object Model (POM)** and custom fixtures across Desktop & Mobile viewports, cutting manual regression effort.*
- *Designed and automated **15+ functional, negative, and Boundary Value Analysis (BVA)** test cases covering authentication, cart quantity limits, promo eligibility, and Indian mobile/pincode validation.*
- *Implemented **API & network interception** (`page.route`) to verify graceful UI degradation on HTTP 500 errors and validate `POST /api/checkout` request/response contracts.*
- *Authored IEEE-style **Test Plan, Requirements Traceability Matrix (RTM), and Jira-format Bug Reports** (with Severity vs Priority) against a bug-injected e-commerce testbed.*

---

## 3. Common Mumbai QA Intern Interview Questions (Answered Using This Project)

### Q1: "Walk me through your automation framework."
> *"I built a Playwright + TypeScript framework using the Page Object Model (`pages/LoginPage.ts`, `CatalogPage.ts`, `CartPage.ts`) so locators and page actions are decoupled from test specs. I used custom Playwright fixtures (`fixtures/testFixtures.ts`) for pre-authenticated state, `data-testid` attributes for resilient selectors, and tagged tests with `@smoke` and `@regression` for selective CI execution in GitHub Actions."*

### Q2: "How did you apply Boundary Value Analysis (BVA) and Equivalence Partitioning (EP)?"
> *"In the shopping cart, item quantity has valid bounds `[1, min(10, stock)]`. I tested the lower boundary (`1` and attempting `-1` to `0`) and upper boundary (`stock=5` and attempting `6`). For promo codes like `FLAT200` (min ₹1,000), I tested below-threshold (₹499) vs above-threshold. For EP, I partitioned mobile numbers into valid 10-digit Indian numbers (`^[6-9]\d{9}$`) vs invalid 5-digit strings."*

### Q3: "What is the difference between Severity and Priority? Give an example from your project."
> *"Severity is the technical/business impact of a defect; Priority is how urgently it must be fixed.*
> - *High Severity + High Priority (P1): `BUG-01` where `FLAT200` applies below ₹1,000 causes direct revenue loss.*
> - *Medium Severity + Lower Priority (P2): `BUG-04` where price sorting is lexicographical instead of numeric degrades UX but doesn't block checkout."*

### Q4: "How do you test frontend behavior when the backend API fails?"
> *"Instead of waiting for a real server outage, I used Playwright's `page.route('**/api/products', ...)` in `tests/network-mocking.spec.ts` to stub an HTTP 500 response and assert that the UI displays a user-friendly error banner rather than crashing or showing an infinite spinner."*
