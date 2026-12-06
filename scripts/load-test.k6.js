import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';
import exec from 'k6/execution';

const testData = JSON.parse(open('./.loadtest-data.json'));
const BASE_URL = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const PEAK_SCALE = Number(__ENV.SCALE || '1'); // 1 = 1000 VUs total

function scaleVus(n) {
  return Math.max(1, Math.round(n * PEAK_SCALE));
}

// Custom metrics
const errorRate = new Rate('app_error_rate');
const status2xx = new Counter('status_2xx');
const status429 = new Counter('status_429_rate_limited');
const status5xx = new Counter('status_5xx_server_error');
const statusOther = new Counter('status_other');

const homeLatency = new Trend('latency_home_page', true);
const productsApiLatency = new Trend('latency_products_api', true);
const loginLatency = new Trend('latency_login_api', true);
const createOrderLatency = new Trend('latency_create_order_api', true);
const ordersCreated = new Counter('orders_created_success');

export const options = {
  scenarios: {
    // 600 VUs: Public browsing (home, menu, product detail, search)
    browse_visitors: {
      executor: 'ramping-vus',
      exec: 'browseFlow',
      startVUs: 0,
      stages: [
        { duration: '15s', target: scaleVus(600) },
        { duration: '30s', target: scaleVus(600) },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
    },
    // 200 VUs: Logged-in customers checking profile & order history
    customer_accounts: {
      executor: 'ramping-vus',
      exec: 'customerAccountFlow',
      startVUs: 0,
      stages: [
        { duration: '15s', target: scaleVus(200) },
        { duration: '30s', target: scaleVus(200) },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
    },
    // 150 VUs: Logged-in customers browsing & placing real orders
    checkout_orders: {
      executor: 'ramping-vus',
      exec: 'checkoutOrderFlow',
      startVUs: 0,
      stages: [
        { duration: '15s', target: scaleVus(150) },
        { duration: '30s', target: scaleVus(150) },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
    },
    // 50 VUs: Brand new users registering & placing an order
    new_registrations: {
      executor: 'ramping-vus',
      exec: 'registerAndOrderFlow',
      startVUs: 0,
      stages: [
        { duration: '15s', target: scaleVus(50) },
        { duration: '30s', target: scaleVus(50) },
        { duration: '10s', target: 0 },
      ],
      gracefulRampDown: '5s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<3000'],
  },
};

// Per-VU cached auth cookie so a returning VU doesn't re-login on every loop
let cachedAuthCookie = null;

function getVuIp() {
  const id = exec.vu.idInInstance; // 1..1000 globally across scenarios
  const third = Math.floor((id - 1) / 250) + 1;
  const fourth = ((id - 1) % 250) + 1;
  return `10.99.${third}.${fourth}`;
}

function getBaseHeaders(extra = {}) {
  return Object.assign(
    {
      'X-Forwarded-For': getVuIp(),
      Origin: BASE_URL,
      Referer: `${BASE_URL}/`,
    },
    extra
  );
}

function recordStatus(res) {
  if (res.status >= 200 && res.status < 300) {
    status2xx.add(1);
    errorRate.add(0);
  } else if (res.status === 429) {
    status429.add(1);
    errorRate.add(1);
  } else if (res.status >= 500 || res.status === 0) {
    status5xx.add(1);
    errorRate.add(1);
  } else {
    statusOther.add(1);
    errorRate.add(1);
  }
}

function extractAuthCookie(res) {
  const setCookie = res.headers['Set-Cookie'] || res.headers['set-cookie'];
  if (!setCookie) return null;
  const raw = Array.isArray(setCookie) ? setCookie.join('; ') : String(setCookie);
  const match = raw.match(/halawiano_token=([^;]+)/);
  return match ? `halawiano_token=${match[1]}` : null;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function ensureLoggedIn() {
  if (cachedAuthCookie) return cachedAuthCookie;

  const userIndex = ((exec.vu.idInInstance - 1) % testData.usersCount) + 1;
  const phone = `0199000${String(userIndex).padStart(4, '0')}`;

  const res = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ phone, password: testData.password }),
    {
      headers: getBaseHeaders({ 'Content-Type': 'application/json' }),
      tags: { name: 'POST /api/auth/login' },
    }
  );
  recordStatus(res);
  loginLatency.add(res.timings.duration);

  const ok = check(res, {
    'login status 200': (r) => r.status === 200,
  });

  if (ok) {
    const cookie = extractAuthCookie(res);
    if (cookie) {
      cachedAuthCookie = cookie;
    }
  }
  return cachedAuthCookie;
}

export function browseFlow() {
  const product = pickRandom(testData.products);
  const category = pickRandom(testData.categories);

  group('Public Browsing', () => {
    const rHome = http.get(`${BASE_URL}/`, {
      headers: getBaseHeaders(),
      tags: { name: 'GET /' },
    });
    recordStatus(rHome);
    homeLatency.add(rHome.timings.duration);
    check(rHome, { 'home 200': (r) => r.status === 200 });

    sleep(0.3 + Math.random() * 0.5);

    const rCats = http.get(`${BASE_URL}/api/categories`, {
      headers: getBaseHeaders(),
      tags: { name: 'GET /api/categories' },
    });
    recordStatus(rCats);
    check(rCats, { 'categories 200': (r) => r.status === 200 });

    const rProds = http.get(
      `${BASE_URL}/api/products?category=${encodeURIComponent(category.slug)}&q=${encodeURIComponent('تورتة')}&minPrice=50&maxPrice=900`,
      {
        headers: getBaseHeaders(),
        tags: { name: 'GET /api/products' },
      }
    );
    recordStatus(rProds);
    productsApiLatency.add(rProds.timings.duration);
    check(rProds, { 'products 200': (r) => r.status === 200 });

    sleep(0.4 + Math.random() * 0.6);

    const rMenu = http.get(`${BASE_URL}/menu`, {
      headers: getBaseHeaders(),
      tags: { name: 'GET /menu' },
    });
    recordStatus(rMenu);
    check(rMenu, { 'menu page 200': (r) => r.status === 200 });

    const rDetail = http.get(`${BASE_URL}/api/products/${product.id}`, {
      headers: getBaseHeaders(),
      tags: { name: 'GET /api/products/[id]' },
    });
    recordStatus(rDetail);
    check(rDetail, { 'product detail 200': (r) => r.status === 200 });
  });

  sleep(0.5 + Math.random() * 1.0);
}

export function customerAccountFlow() {
  const cookie = ensureLoggedIn();
  if (!cookie) {
    sleep(1);
    return;
  }

  group('Customer Account & Orders Read', () => {
    const authHeaders = getBaseHeaders({ Cookie: cookie });

    const rMe = http.get(`${BASE_URL}/api/auth/me`, {
      headers: authHeaders,
      tags: { name: 'GET /api/auth/me' },
    });
    recordStatus(rMe);
    check(rMe, { 'me 200': (r) => r.status === 200 });

    sleep(0.3 + Math.random() * 0.4);

    const rOrders = http.get(`${BASE_URL}/api/orders`, {
      headers: authHeaders,
      tags: { name: 'GET /api/orders' },
    });
    recordStatus(rOrders);
    check(rOrders, { 'orders list 200': (r) => r.status === 200 });

    const rOrdersPage = http.get(`${BASE_URL}/orders`, {
      headers: authHeaders,
      tags: { name: 'GET /orders' },
    });
    recordStatus(rOrdersPage);
    check(rOrdersPage, { 'orders page 200': (r) => r.status === 200 });
  });

  sleep(0.8 + Math.random() * 1.0);
}

export function checkoutOrderFlow() {
  const cookie = ensureLoggedIn();
  if (!cookie) {
    sleep(1);
    return;
  }

  const product = pickRandom(testData.products);
  const authHeaders = getBaseHeaders({ Cookie: cookie });

  group('Browse -> Checkout -> Create Order', () => {
    const rProds = http.get(`${BASE_URL}/api/products`, {
      headers: authHeaders,
      tags: { name: 'GET /api/products' },
    });
    recordStatus(rProds);
    productsApiLatency.add(rProds.timings.duration);

    sleep(0.4 + Math.random() * 0.5);

    const rCheckout = http.get(`${BASE_URL}/checkout`, {
      headers: authHeaders,
      tags: { name: 'GET /checkout' },
    });
    recordStatus(rCheckout);
    check(rCheckout, { 'checkout page 200': (r) => r.status === 200 });

    const baseLoc = pickRandom(testData.locations);
    const payload = JSON.stringify({
      location: {
        formattedAddress: baseLoc.formattedAddress,
        lat: baseLoc.lat,
        lng: baseLoc.lng,
        locationToken: baseLoc.locationToken,
        buildingDetails: `عمارة ${exec.vu.idInInstance}`,
      },
      notes: 'طلب اختبار ضغط',
      items: [
        {
          productId: product.id,
          quantity: 1 + (exec.vu.iterationInScenario % 3),
        },
      ],
    });

    const rOrder = http.post(`${BASE_URL}/api/orders`, payload, {
      headers: getBaseHeaders({
        Cookie: cookie,
        'Content-Type': 'application/json',
      }),
      tags: { name: 'POST /api/orders' },
    });
    recordStatus(rOrder);
    createOrderLatency.add(rOrder.timings.duration);

    const created = check(rOrder, {
      'order created 201': (r) => r.status === 201,
    });
    if (created) {
      ordersCreated.add(1);
    }
  });

  sleep(1.5 + Math.random() * 1.5);
}

export function registerAndOrderFlow() {
  const product = pickRandom(testData.products);
  const vuId = exec.vu.idInInstance;
  const iter = exec.vu.iterationInScenario;
  // 11-digit unique phone matching /^0198\d{7}$/
  const uniquePhone = `0198${String(vuId).padStart(4, '0')}${String(iter % 1000).padStart(3, '0')}`;
  // Unique IP per iteration so register rate-limit (6/hr per IP) tests DB/CPU capacity
  const regIp = `10.99.${200 + (iter % 50)}.${(vuId % 250) + 1}`;

  group('New User Register + Order', () => {
    const rReg = http.post(
      `${BASE_URL}/api/auth/register`,
      JSON.stringify({
        fullName: `عميل جديد ${vuId}`,
        phone: uniquePhone,
        password: testData.password,
        defaultAddress: 'مدينة نصر، القاهرة',
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': regIp,
          Origin: BASE_URL,
          Referer: `${BASE_URL}/register`,
        },
        tags: { name: 'POST /api/auth/register' },
      }
    );
    recordStatus(rReg);

    const regOk = check(rReg, {
      'register 201': (r) => r.status === 201,
    });
    if (!regOk) return;

    const cookie = extractAuthCookie(rReg);
    if (!cookie) return;

    sleep(0.3);

    const baseLoc = pickRandom(testData.locations);
    const rOrder = http.post(
      `${BASE_URL}/api/orders`,
      JSON.stringify({
        location: {
          formattedAddress: baseLoc.formattedAddress,
          lat: baseLoc.lat,
          lng: baseLoc.lng,
          locationToken: baseLoc.locationToken,
          buildingDetails: 'الدور 3 شقة 5',
        },
        phone: uniquePhone,
        notes: 'أول طلب - اختبار ضغط',
        items: [{ productId: product.id, quantity: 1 }],
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookie,
          'X-Forwarded-For': regIp,
          Origin: BASE_URL,
          Referer: `${BASE_URL}/checkout`,
        },
        tags: { name: 'POST /api/orders' },
      }
    );
    recordStatus(rOrder);
    createOrderLatency.add(rOrder.timings.duration);
    if (check(rOrder, { 'new user order 201': (r) => r.status === 201 })) {
      ordersCreated.add(1);
    }
  });

  sleep(2.0 + Math.random() * 1.5);
}
