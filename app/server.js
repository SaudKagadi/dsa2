const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 4173;
const PUBLIC_DIR = path.join(__dirname, 'public');

const PRODUCTS = [
  { id: 1, name: 'NoisePulse Wireless Earbuds', category: 'Audio', price: 1499, stock: 8, rating: 4.5 },
  { id: 2, name: 'ProType Mechanical Keyboard', category: 'Electronics', price: 3299, stock: 5, rating: 4.8 },
  { id: 3, name: 'SwiftCharge 65W GaN Adapter', category: 'Accessories', price: 1299, stock: 12, rating: 4.6 },
  { id: 4, name: 'ErgoLift Laptop Stand', category: 'Accessories', price: 899, stock: 15, rating: 4.3 },
  { id: 5, name: 'StudioBass Over-Ear Headphones', category: 'Audio', price: 2499, stock: 6, rating: 4.7 },
  { id: 6, name: 'AeroGlide Wireless Mouse', category: 'Electronics', price: 699, stock: 10, rating: 4.4 },
  { id: 7, name: 'MagSafe Braided USB-C Cable', category: 'Accessories', price: 499, stock: 20, rating: 4.2 },
  { id: 8, name: 'UltraView 1080p Webcam', category: 'Electronics', price: 2199, stock: 4, rating: 4.5 }
];

const USERS = {
  'standard@shopguard.in': { password: 'Pass@123', name: 'Saud Kagadi', role: 'customer', locked: false },
  'locked@shopguard.in': { password: 'Pass@123', name: 'Locked User', role: 'customer', locked: true }
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { status: 'ok', service: 'shopguard-sut' });
  }

  if (pathname === '/api/login' && req.method === 'POST') {
    try {
      const { email, password } = await parseBody(req);
      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email and password are required.' });
      }
      const user = USERS[String(email).trim().toLowerCase()];
      if (!user || user.password !== password) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }
      if (user.locked) {
        return sendJson(res, 403, { error: 'Account is locked. Please contact support.' });
      }
      return sendJson(res, 200, {
        token: 'sg-demo-token-' + Date.now(),
        user: { email: email.trim().toLowerCase(), name: user.name }
      });
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON payload.' });
    }
  }

  if (pathname === '/api/products' && req.method === 'GET') {
    return sendJson(res, 200, { products: PRODUCTS });
  }

  if (pathname === '/api/checkout' && req.method === 'POST') {
    try {
      const payload = await parseBody(req);
      const { items, customer, total } = payload;
      if (!Array.isArray(items) || items.length === 0) {
        return sendJson(res, 400, { error: 'Cart cannot be empty.' });
      }
      if (!customer || !customer.fullName || !customer.email || !customer.phone || !customer.pincode) {
        return sendJson(res, 400, { error: 'Missing required customer details.' });
      }
      const orderId = 'SG-' + Math.floor(100000 + Math.random() * 900000);
      return sendJson(res, 201, {
        orderId,
        status: 'CONFIRMED',
        total,
        createdAt: new Date().toISOString()
      });
    } catch {
      return sendJson(res, 400, { error: 'Invalid checkout payload.' });
    }
  }

  // Serve static files
  let filePath = pathname === '/' ? '/index.html' : pathname;
  const safePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    const ext = path.extname(fullPath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`ShopGuard SUT running at http://localhost:${PORT}`);
});
