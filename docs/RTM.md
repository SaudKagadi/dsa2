# Requirements Traceability Matrix (RTM)

| Req ID | Requirement Description | Manual Test Cases | Automated Spec File | Status |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | Secure user authentication & locked account handling | TC-01, TC-02, TC-03, TC-04 | `tests/auth.spec.ts` | Covered |
| **REQ-02** | Product search, category filter & numeric price sort | TC-05, TC-06 | `tests/catalog-and-bva.spec.ts` | Covered |
| **REQ-03** | Cart quantity boundaries (`1 <= qty <= min(10, stock)`) | TC-07, TC-08 | `tests/catalog-and-bva.spec.ts` | Covered |
| **REQ-04** | Promotional discount rules (`SAVE10`, `FLAT200`, `EXPIRED50`) | TC-09, TC-10, TC-11 | `tests/checkout-e2e.spec.ts` | Covered |
| **REQ-05** | Indian mobile & pin code checkout validation | TC-12, TC-13 | `tests/checkout-e2e.spec.ts` | Covered |
| **REQ-06** | End-to-End order creation & API payload integrity | TC-15 | `tests/network-mocking.spec.ts` | Covered |
| **REQ-07** | Graceful degradation on backend 500 errors | TC-14 | `tests/network-mocking.spec.ts` | Covered |
