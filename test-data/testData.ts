export const USERS = {
  standard: {
    email: 'standard@shopguard.in',
    password: 'Pass@123',
    name: 'Saud Kagadi'
  },
  locked: {
    email: 'locked@shopguard.in',
    password: 'Pass@123'
  },
  invalid: {
    email: 'wrong@shopguard.in',
    password: 'WrongPassword'
  }
} as const;

export const PRODUCTS = {
  earbuds: { id: 1, name: 'NoisePulse Wireless Earbuds', price: 1499, stock: 8 },
  keyboard: { id: 2, name: 'ProType Mechanical Keyboard', price: 3299, stock: 5 },
  cable: { id: 7, name: 'MagSafe Braided USB-C Cable', price: 499, stock: 20 }
} as const;

export const CHECKOUT_CUSTOMER = {
  fullName: 'Saud Kagadi',
  email: 'standard@shopguard.in',
  phone: '9876543210',
  pincode: '400001',
  paymentMethod: 'UPI'
} as const;
