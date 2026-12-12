import { Locator, Page, expect } from '@playwright/test';

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  pincode: string;
  paymentMethod: string;
}

export class CartPage {
  readonly page: Page;
  readonly cartSection: Locator;
  readonly promoInput: Locator;
  readonly applyPromoButton: Locator;
  readonly promoMessage: Locator;
  readonly subtotalValue: Locator;
  readonly discountValue: Locator;
  readonly totalValue: Locator;
  readonly checkoutError: Locator;
  readonly placeOrderButton: Locator;
  readonly orderSection: Locator;
  readonly orderId: Locator;
  readonly orderTotal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartSection = page.getByTestId('cart-section');
    this.promoInput = page.getByTestId('promo-input');
    this.applyPromoButton = page.getByTestId('apply-promo-btn');
    this.promoMessage = page.getByTestId('promo-msg');
    this.subtotalValue = page.getByTestId('subtotal-val');
    this.discountValue = page.getByTestId('discount-val');
    this.totalValue = page.getByTestId('total-val');
    this.checkoutError = page.getByTestId('checkout-error');
    this.placeOrderButton = page.getByTestId('place-order-btn');
    this.orderSection = page.getByTestId('order-section');
    this.orderId = page.getByTestId('order-id');
    this.orderTotal = page.getByTestId('order-total');
  }

  async incrementQty(productId: number) {
    await this.page.getByTestId(`qty-inc-${productId}`).click();
  }

  async decrementQty(productId: number) {
    await this.page.getByTestId(`qty-dec-${productId}`).click();
  }

  async removeItem(productId: number) {
    await this.page.getByTestId(`remove-item-${productId}`).click();
  }

  async getQty(productId: number): Promise<number> {
    const text = await this.page.getByTestId(`qty-val-${productId}`).textContent();
    return Number(text?.trim() ?? '0');
  }

  async applyPromo(code: string) {
    await this.promoInput.fill(code);
    await this.applyPromoButton.click();
  }

  async fillCheckoutAndSubmit(customer: CustomerDetails) {
    await this.page.getByTestId('checkout-name').fill(customer.fullName);
    await this.page.getByTestId('checkout-email').fill(customer.email);
    await this.page.getByTestId('checkout-phone').fill(customer.phone);
    await this.page.getByTestId('checkout-pincode').fill(customer.pincode);
    await this.page.getByTestId('payment-method').selectOption(customer.paymentMethod);
    await this.placeOrderButton.click();
  }

  async expectOrderConfirmed() {
    await expect(this.orderSection).toBeVisible();
    await expect(this.orderId).toHaveText(/^SG-\d{6}$/);
  }
}
