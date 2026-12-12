const params = new URLSearchParams(window.location.search);
const BUG_MODE = params.get('bugMode') === '1';

const state = {
  user: null,
  products: [],
  cart: [],
  promoCode: null
};

const el = (id) => document.getElementById(id);

if (BUG_MODE) {
  el('bug-badge').classList.remove('hidden');
}

function showSection(sectionId) {
  ['login-section', 'store-section', 'cart-section', 'order-section'].forEach((id) => {
    el(id).classList.toggle('hidden', id !== sectionId);
  });
}

function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

async function handleLogin(e) {
  e.preventDefault();
  const email = el('email').value.trim();
  const password = el('password').value;
  const errEl = el('login-error');
  errEl.classList.add('hidden');

  if (!email || !password) {
    errEl.textContent = 'Email and password are required.';
    errEl.classList.remove('hidden');
    return;
  }

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || 'Login failed.';
      errEl.classList.remove('hidden');
      return;
    }

    state.user = data.user;
    el('user-greeting').textContent = `Hi, ${state.user.name}`;
    el('user-greeting').classList.remove('hidden');
    el('cart-toggle-btn').classList.remove('hidden');
    el('logout-btn').classList.remove('hidden');
    el('cust-name').value = state.user.name;
    el('cust-email').value = state.user.email;

    await loadProducts();
    showSection('store-section');
  } catch {
    errEl.textContent = 'Network error. Please try again.';
    errEl.classList.remove('hidden');
  }
}

async function loadProducts() {
  const errEl = el('catalog-error');
  errEl.classList.add('hidden');
  try {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error('Failed to load catalog');
    const data = await res.json();
    state.products = data.products;
    renderProducts();
  } catch {
    errEl.textContent = 'Unable to load products right now. Please refresh later.';
    errEl.classList.remove('hidden');
    el('product-grid').innerHTML = '';
  }
}

function renderProducts() {
  const query = el('search-input').value.trim().toLowerCase();
  const category = el('category-filter').value;
  const sort = el('sort-select').value;

  let list = state.products.filter((p) => {
    const matchesQuery = p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
    const matchesCat = category === 'ALL' || p.category === category;
    return matchesQuery && matchesCat;
  });

  if (sort === 'price-asc') {
    list = [...list].sort((a, b) => {
      if (BUG_MODE) {
        // BUG-04: Lexicographical string sort instead of numeric sort
        return String(a.price).localeCompare(String(b.price));
      }
      return a.price - b.price;
    });
  } else if (sort === 'price-desc') {
    list = [...list].sort((a, b) => b.price - a.price);
  }

  const grid = el('product-grid');
  if (list.length === 0) {
    grid.innerHTML = '<p data-testid="empty-catalog">No products match your filter.</p>';
    return;
  }

  grid.innerHTML = list.map((p) => `
    <article class="product-card" data-testid="product-card-${p.id}">
      <div>
        <div class="product-cat">${p.category}</div>
        <div class="product-title" data-testid="product-name-${p.id}">${p.name}</div>
        <div class="product-price" data-testid="product-price-${p.id}">${formatINR(p.price)}</div>
        <div class="product-meta">★ ${p.rating} · Stock: ${p.stock}</div>
      </div>
      <button class="btn btn-primary" data-testid="add-to-cart-${p.id}" onclick="addToCart(${p.id})">
        Add to Cart
      </button>
    </article>
  `).join('');
}

window.addToCart = function(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    if (existing.qty < Math.min(10, product.stock)) {
      existing.qty += 1;
    }
  } else {
    state.cart.push({ ...product, qty: 1 });
  }
  updateCartBadge();
};

window.updateQty = function(productId, delta) {
  const item = state.cart.find((i) => i.id === productId);
  if (!item) return;

  const nextQty = item.qty + delta;
  const maxQty = Math.min(10, item.stock);

  if (BUG_MODE) {
    // BUG-02: Allows quantity <= 0
    if (nextQty <= maxQty) item.qty = nextQty;
  } else {
    if (nextQty < 1 || nextQty > maxQty) return;
    item.qty = nextQty;
  }
  updateCartBadge();
  renderCart();
};

window.removeFromCart = function(productId) {
  state.cart = state.cart.filter((i) => i.id !== productId);
  updateCartBadge();
  renderCart();
};

function updateCartBadge() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  el('cart-count').textContent = String(totalCount);
}

function calculateTotals() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  let discount = 0;

  if (state.promoCode === 'SAVE10' && subtotal >= 500) {
    discount = Math.round(subtotal * 0.1);
  } else if (state.promoCode === 'FLAT200') {
    if (BUG_MODE || subtotal >= 1000) {
      // BUG-01: Applies FLAT200 even when subtotal < 1000 in BUG_MODE
      discount = 200;
    }
  }
  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total };
}

function renderCart() {
  const container = el('cart-items');
  const summary = el('cart-summary');

  if (state.cart.length === 0) {
    container.innerHTML = '<p data-testid="empty-cart">Your cart is empty.</p>';
    summary.classList.add('hidden');
    return;
  }

  summary.classList.remove('hidden');
  container.innerHTML = state.cart.map((item) => `
    <div class="cart-row" data-testid="cart-row-${item.id}">
      <div>
        <strong>${item.name}</strong><br />
        <small>${formatINR(item.price)} each (Max ${Math.min(10, item.stock)})</small>
      </div>
      <div class="qty-controls">
        <button class="btn btn-outline" data-testid="qty-dec-${item.id}" onclick="updateQty(${item.id}, -1)">-</button>
        <span data-testid="qty-val-${item.id}">${item.qty}</span>
        <button class="btn btn-outline" data-testid="qty-inc-${item.id}" onclick="updateQty(${item.id}, 1)">+</button>
        <button class="btn btn-danger" data-testid="remove-item-${item.id}" onclick="removeFromCart(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');

  const { subtotal, discount, total } = calculateTotals();
  el('subtotal-val').textContent = formatINR(subtotal);
  el('discount-val').textContent = '-' + formatINR(discount);
  el('total-val').textContent = formatINR(total);
}

function handleApplyPromo() {
  const code = el('promo-input').value.trim().toUpperCase();
  const msgEl = el('promo-msg');
  msgEl.classList.remove('hidden', 'error-msg', 'info-msg');

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (code === 'SAVE10') {
    if (subtotal < 500) {
      msgEl.textContent = 'SAVE10 requires a minimum subtotal of ₹500.';
      msgEl.classList.add('error-msg');
      return;
    }
    state.promoCode = 'SAVE10';
    msgEl.textContent = 'Promo SAVE10 applied (10% off)!';
    msgEl.classList.add('info-msg');
  } else if (code === 'FLAT200') {
    if (!BUG_MODE && subtotal < 1000) {
      msgEl.textContent = 'FLAT200 requires a minimum subtotal of ₹1,000.';
      msgEl.classList.add('error-msg');
      return;
    }
    state.promoCode = 'FLAT200';
    msgEl.textContent = 'Promo FLAT200 applied (₹200 off)!';
    msgEl.classList.add('info-msg');
  } else if (code === 'EXPIRED50') {
    msgEl.textContent = 'Promo code EXPIRED50 has expired.';
    msgEl.classList.add('error-msg');
  } else {
    msgEl.textContent = 'Invalid promo code.';
    msgEl.classList.add('error-msg');
  }
  renderCart();
}

async function handleCheckout(e) {
  e.preventDefault();
  const errEl = el('checkout-error');
  errEl.classList.add('hidden');

  const fullName = el('cust-name').value.trim();
  const email = el('cust-email').value.trim();
  const phone = el('cust-phone').value.trim();
  const pincode = el('cust-pincode').value.trim();
  const paymentMethod = el('payment-method').value;

  if (!fullName || !email.includes('@')) {
    errEl.textContent = 'Please enter a valid full name and email.';
    errEl.classList.remove('hidden');
    return;
  }

  if (!BUG_MODE && !/^[6-9]\d{9}$/.test(phone)) {
    // BUG-03: Phone validation skipped when BUG_MODE is active
    errEl.textContent = 'Please enter a valid 10-digit Indian mobile number.';
    errEl.classList.remove('hidden');
    return;
  }

  if (!/^\d{6}$/.test(pincode)) {
    errEl.textContent = 'Please enter a valid 6-digit pin code.';
    errEl.classList.remove('hidden');
    return;
  }

  const { total } = calculateTotals();
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: state.cart,
      customer: { fullName, email, phone, pincode, paymentMethod },
      total
    })
  });
  const data = await res.json();
  if (!res.ok) {
    errEl.textContent = data.error || 'Checkout failed.';
    errEl.classList.remove('hidden');
    return;
  }

  el('order-id').textContent = data.orderId;
  el('order-total').textContent = formatINR(data.total);
  state.cart = [];
  state.promoCode = null;
  updateCartBadge();
  showSection('order-section');
}

el('login-form').addEventListener('submit', handleLogin);
el('search-input').addEventListener('input', renderProducts);
el('category-filter').addEventListener('change', renderProducts);
el('sort-select').addEventListener('change', renderProducts);
el('cart-toggle-btn').addEventListener('click', () => { renderCart(); showSection('cart-section'); });
el('back-to-shop-btn').addEventListener('click', () => showSection('store-section'));
el('apply-promo-btn').addEventListener('click', handleApplyPromo);
el('checkout-form').addEventListener('submit', handleCheckout);
el('new-order-btn').addEventListener('click', () => showSection('store-section'));
el('logout-btn').addEventListener('click', () => {
  state.user = null;
  state.cart = [];
  state.promoCode = null;
  el('user-greeting').classList.add('hidden');
  el('cart-toggle-btn').classList.add('hidden');
  el('logout-btn').classList.add('hidden');
  el('email').value = '';
  el('password').value = '';
  showSection('login-section');
});
