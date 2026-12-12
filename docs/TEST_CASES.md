# Test Cases — ShopGuard E-Commerce

| TC ID | Module | Technique | Precondition | Test Steps | Expected Result | Priority | Automated Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Auth | Positive | User on login page | Enter `standard@shopguard.in` / `Pass@123`, click Sign In | Redirects to Storefront; greeting shows user name | P0 | `tests/auth.spec.ts` |
| **TC-02** | Auth | Negative (EP) | User on login page | Enter invalid email/password, click Sign In | HTTP 401; error banner `"Invalid email or password."` | P1 | `tests/auth.spec.ts` |
| **TC-03** | Auth | Negative | User on login page | Enter `locked@shopguard.in` / `Pass@123`, click Sign In | HTTP 403; error banner `"Account is locked."` | P1 | `tests/auth.spec.ts` |
| **TC-04** | Auth | Negative (BVA) | User on login page | Leave email & password blank, click Sign In | Client-side validation `"Email and password are required."` | P2 | `tests/auth.spec.ts` |
| **TC-05** | Catalog | Functional | Logged in | Select `Audio` category, search `"Earbuds"` | Only `NoisePulse Wireless Earbuds` is displayed | P1 | `tests/catalog-and-bva.spec.ts` |
| **TC-06** | Catalog | Functional | Logged in | Select `Price: Low to High` | Prices sorted numerically (`499 <= 699 <= 899 <= ...`) | P1 | `tests/catalog-and-bva.spec.ts` |
| **TC-07** | Cart | BVA (Lower) | 1 item in cart | Click `-` quantity button | Quantity remains `1` (never `0` or negative) | P0 | `tests/catalog-and-bva.spec.ts` |
| **TC-08** | Cart | BVA (Upper) | Keyboard (stock=5) in cart | Click `+` 6 times | Quantity caps at `5` (stock limit) | P1 | `tests/catalog-and-bva.spec.ts` |
| **TC-09** | Promo | Decision Table | Cart subtotal ₹1,499 | Apply `SAVE10` | 10% discount (`-₹150`), total `₹1,349` | P0 | `tests/checkout-e2e.spec.ts` |
| **TC-10** | Promo | BVA (Threshold) | Cart subtotal ₹499 | Apply `FLAT200` | Rejected with `"minimum subtotal of ₹1,000"` | P1 | `tests/checkout-e2e.spec.ts` |
| **TC-11** | Promo | Negative | Item in cart | Apply `EXPIRED50` | Error `"Promo code EXPIRED50 has expired."` | P2 | `tests/checkout-e2e.spec.ts` |
| **TC-12** | Checkout | EP (Invalid) | Item in cart | Enter 5-digit phone `12345`, submit | Error `"Please enter a valid 10-digit Indian mobile number."` | P1 | `tests/checkout-e2e.spec.ts` |
| **TC-13** | Checkout | EP (Invalid) | Item in cart | Enter 3-digit pincode `400`, submit | Error `"Please enter a valid 6-digit pin code."` | P1 | `tests/checkout-e2e.spec.ts` |
| **TC-14** | Network | Resilience | Mock `/api/products` -> 500 | Log in as standard user | Graceful error banner `"Unable to load products"` | P1 | `tests/network-mocking.spec.ts` |
| **TC-15** | E2E | API + UI | Item in cart | Submit valid checkout | `POST /api/checkout` returns `201`; Order ID `SG-XXXXXX` shown | P0 | `tests/network-mocking.spec.ts` |
