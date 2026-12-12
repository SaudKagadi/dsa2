# Bug Reports — ShopGuard (`?bugMode=1`)

> These 4 realistic defects are reproducible in the SUT by appending `?bugMode=1` to the URL or running `npm run test:bug-hunt`.

---

## BUG-01: `FLAT200` promo code applies discount even when cart subtotal is below ₹1,000
- **Severity:** High (Financial impact / revenue leakage)
- **Priority:** P1 (Fix before release)
- **Environment:** Chrome / Node 24 / `http://localhost:4173/?bugMode=1`
- **Steps to Reproduce:**
  1. Log in as `standard@shopguard.in`.
  2. Add `MagSafe Braided USB-C Cable` (₹499) to Cart.
  3. Open Cart and apply promo code `FLAT200`.
- **Expected Result:** Error message `"FLAT200 requires a minimum subtotal of ₹1,000."` and discount remains `₹0`.
- **Actual Result:** Discount of `₹200` is applied, reducing total to `₹299`.

---

## BUG-02: Cart quantity decrement button allows quantity to drop to `0` (or negative)
- **Severity:** High (Corrupts cart count and order total)
- **Priority:** P1
- **Environment:** Chrome / `http://localhost:4173/?bugMode=1`
- **Steps to Reproduce:**
  1. Add `NoisePulse Wireless Earbuds` (qty = 1) to Cart.
  2. Open Cart and click `-` button once.
- **Expected Result:** Quantity stays at `1` (or prompts item removal).
- **Actual Result:** Quantity drops to `0` (and `-1` on further clicks), corrupting subtotal.

---

## BUG-03: Checkout accepts invalid 5-digit mobile number without validation
- **Severity:** Medium (Data integrity / failed delivery notifications)
- **Priority:** P2
- **Environment:** Chrome / `http://localhost:4173/?bugMode=1`
- **Steps to Reproduce:**
  1. Add any item to Cart and open Checkout.
  2. Enter `12345` in the Mobile field and valid values in other fields.
  3. Click `Place Order`.
- **Expected Result:** Form blocks submission with `"Please enter a valid 10-digit Indian mobile number."`
- **Actual Result:** Order is submitted (`POST /api/checkout` returns `201 Created`).

---

## BUG-04: "Price: Low to High" sorts prices lexicographically instead of numerically
- **Severity:** Medium (Poor UX / misleading product ordering)
- **Priority:** P2
- **Environment:** Chrome / `http://localhost:4173/?bugMode=1`
- **Steps to Reproduce:**
  1. Log in to Storefront.
  2. Select `Price: Low to High` in Sort dropdown.
- **Expected Result:** `₹499` appears before `₹1,299`.
- **Actual Result:** `₹1,299` appears before `₹499` because `"1299" < "499"` in string comparison.
