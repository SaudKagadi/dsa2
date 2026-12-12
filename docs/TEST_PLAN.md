# Test Plan — ShopGuard E-Commerce Web Application

## 1. Objective
Validate the functional correctness, business rule enforcement, API integration, and responsive UI behavior of the **ShopGuard** E-Commerce Storefront before release.

## 2. Scope
### In-Scope
- **Authentication**: Standard login, locked account handling (HTTP 403), invalid credentials (HTTP 401), empty field validation, logout.
- **Product Catalog**: Search, category filtering, numeric price sorting (ascending/descending).
- **Shopping Cart & BVA**: Add/remove items, quantity boundaries (`min = 1`, `max = min(10, stock)`), subtotal/discount calculation.
- **Promotions**: `SAVE10` (10% off, min ₹500), `FLAT200` (₹200 off, min ₹1,000), `EXPIRED50`, invalid codes.
- **Checkout & Validation**: 10-digit Indian mobile (`^[6-9]\d{9}$`), 6-digit pin code (`^\d{6}$`), order ID generation (`SG-XXXXXX`).
- **Resilience**: Graceful UI handling of `/api/products` 500 errors via network interception.

### Out-of-Scope
- Real payment gateway (Razorpay/UPI) external redirects.
- Load/stress testing (JMeter/k6).

## 3. Test Strategy & Techniques
- **Black-Box Techniques**: Boundary Value Analysis (BVA) on cart quantities and promo thresholds; Equivalence Partitioning (EP) on phone/pincode/email inputs; Decision Table for promo code eligibility.
- **Automation Architecture**: Playwright + TypeScript using **Page Object Model (POM)**, custom fixtures, and `@smoke` / `@regression` tags.
- **Cross-Viewport**: Desktop Chrome (`1280x720`) and Mobile Chrome (`Pixel 5`).

## 4. Entry & Exit Criteria
- **Entry**: Local SUT server healthy (`GET /api/health` returns `200 OK`), test data seeded.
- **Exit**: 100% of `@smoke` tests passing; zero open Critical/Blocker defects; HTML report & traces archived.
