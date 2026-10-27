const http = require('http');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });
process.env.NODE_ENV = 'test';

const { connectDB, disconnectDB } = require('../config/db');
const app = require('../server');
const seedData = require('../seeder');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: JSON.parse(data),
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            raw: data,
          });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
};

async function runSecurityTestSuite() {
  console.log('🔒 =========================================================');
  console.log('🔒 RUNNING ADVANCED SECURITY & HARDENING TEST SUITE');
  console.log('🔒 =========================================================\n');

  let server;
  const testPort = 5990;

  try {
    await connectDB();
    await seedData();

    server = await new Promise((resolve) => {
      const s = app.listen(testPort, () => resolve(s));
    });
    console.log(`📡 Security test server running on port ${testPort}`);

    // TEST 1: Helmet HTTP Security Headers & Tech Fingerprinting Prevention
    console.log('\n▶ Test 1: Verifying Helmet Security Headers & Fingerprint Removal...');
    const healthRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/health',
      method: 'GET',
    });

    if (healthRes.headers['x-powered-by']) {
      throw new Error('Security flaw: X-Powered-By header is present (leaks tech stack)');
    }
    if (healthRes.headers['x-content-type-options'] !== 'nosniff') {
      throw new Error(`Security flaw: Missing or incorrect X-Content-Type-Options: ${healthRes.headers['x-content-type-options']}`);
    }
    console.log('✅ Helmet headers verified: X-Powered-By suppressed, nosniff active.');

    // TEST 2: Privilege Escalation Prevention in Registration
    console.log('\n▶ Test 2: Verifying Privilege Escalation Defense in Registration...');
    const registerAdminAttempt = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        name: 'Malicious Actor',
        email: 'attacker@nexus.com',
        password: 'attackpassword123',
        role: 'admin', // Attempt to escalate to admin
      }
    );

    if (registerAdminAttempt.statusCode !== 201) {
      throw new Error(`Registration failed: ${JSON.stringify(registerAdminAttempt.data)}`);
    }
    if (registerAdminAttempt.data.user.role === 'admin') {
      throw new Error('CRITICAL VULNERABILITY: Public registration granted admin role!');
    }
    if (registerAdminAttempt.data.user.role !== 'customer') {
      throw new Error(`Unexpected assigned role: ${registerAdminAttempt.data.user.role}`);
    }
    console.log('✅ Privilege escalation prevented: Public registration safely forced role to "customer".');

    // TEST 3: NoSQL Operator Injection Defense
    console.log('\n▶ Test 3: Verifying NoSQL Operator Injection ($gt, $ne) Stripping...');
    const noSqlAttempt = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        email: { $ne: null },
        password: 'alexpassword123',
      }
    );

    // Operator in object key was stripped, resulting in invalid string or 400 rejection (not 500 crash or bypass)
    if (noSqlAttempt.statusCode === 500) {
      throw new Error('Server crashed with 500 on NoSQL operator injection payload');
    }
    if (noSqlAttempt.statusCode === 200) {
      throw new Error('CRITICAL VULNERABILITY: NoSQL injection bypassed password check!');
    }
    console.log(`✅ NoSQL injection blocked safely with HTTP ${noSqlAttempt.statusCode}.`);

    // TEST 4: ReDoS (Regular Expression Denial of Service) Protection
    console.log('\n▶ Test 4: Verifying ReDoS Attack Resilience in Catalog Search...');
    const redosStart = Date.now();
    const redosAttempt = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/products?keyword=' + encodeURIComponent('((((((((((a+)+)+)+)+)+)+)+)+)!') + '&category=' + encodeURIComponent('(([a-z]+)+)$'),
      method: 'GET',
    });
    const redosDuration = Date.now() - redosStart;

    if (redosAttempt.statusCode !== 200) {
      throw new Error(`ReDoS test failed: ${JSON.stringify(redosAttempt.data)}`);
    }
    if (redosDuration > 1000) {
      throw new Error(`Potential ReDoS vulnerability: Query took ${redosDuration}ms to evaluate`);
    }
    console.log(`✅ ReDoS protection verified: Safe regex escaping evaluated in ${redosDuration}ms.`);

    // TEST 5: Order Price Tampering Prevention
    console.log('\n▶ Test 5: Verifying Order Price Tampering Defense (Server-side Recalculation)...');
    // Authenticate demo user Alex
    const loginAlex = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { email: 'alex@nexus.com', password: 'alexpassword123' }
    );
    const alexToken = loginAlex.data.user.token;

    const sampleProduct = await Product.findOne({});
    const officialPrice = sampleProduct.discountPrice || sampleProduct.price;

    // Attacker sends order claiming the $250 item only costs $0.01
    const tamperedOrderRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${alexToken}`,
        },
      },
      {
        orderItems: [
          {
            product: sampleProduct._id,
            title: sampleProduct.title,
            qty: 1,
            price: 0.01, // Tampered client price!
          },
        ],
        shippingAddress: {
          fullName: 'Alex Johnson',
          address: '100 Market St',
          city: 'Seattle',
          postalCode: '98101',
          country: 'United States',
          phone: '+1 555-0192',
        },
        itemsPrice: 0.01,
        totalPrice: 0.01,
      }
    );

    if (tamperedOrderRes.statusCode !== 201) {
      throw new Error(`Order placement error: ${JSON.stringify(tamperedOrderRes.data)}`);
    }

    const createdOrder = tamperedOrderRes.data.order;
    if (createdOrder.itemsPrice === 0.01 || createdOrder.totalPrice === 0.01) {
      throw new Error('CRITICAL VULNERABILITY: Server accepted tampered $0.01 price!');
    }
    if (Math.abs(createdOrder.itemsPrice - officialPrice) > 0.01) {
      throw new Error(`Server did not enforce official database price: expected ${officialPrice}, got ${createdOrder.itemsPrice}`);
    }
    console.log(`✅ Price tampering blocked: Server recalculated itemsPrice to official $${createdOrder.itemsPrice.toFixed(2)}.`);

    // TEST 6: Double Payment & Stock Decrement Protection
    console.log('\n▶ Test 6: Verifying Double Payment & Duplicate Inventory Decrement Protection...');
    // Execute first valid payment
    const pay1 = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: `/api/orders/${createdOrder._id}/pay`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${alexToken}`,
        },
      },
      { paymentMethod: 'Card', cardLast4: '4242' }
    );

    if (pay1.statusCode !== 200 || !pay1.data.order.isPaid) {
      throw new Error(`First payment failed: ${JSON.stringify(pay1.data)}`);
    }

    // Attempt second payment on already paid order
    const pay2 = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: `/api/orders/${createdOrder._id}/pay`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${alexToken}`,
        },
      },
      { paymentMethod: 'Card', cardLast4: '4242' }
    );

    if (pay2.statusCode !== 400) {
      throw new Error(`Security flaw: Expected 400 for duplicate payment attempt, got ${pay2.statusCode}`);
    }
    console.log('✅ Double payment prevented: Repeated payment attempts on paid order rejected with 400.');

    // TEST 7: Cross-User Order Isolation (BOLA / IDOR Defense)
    console.log('\n▶ Test 7: Verifying Cross-User Order Isolation (BOLA/IDOR Protection)...');
    // Register second legitimate user Bob
    const bobReg = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { name: 'Bob Smith', email: 'bob@nexus.com', password: 'bobpassword123' }
    );
    const bobToken = bobReg.data.user.token;

    // Bob tries to access Alex's order
    const unauthorizedOrderView = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: `/api/orders/${createdOrder._id}`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${bobToken}` },
    });

    if (unauthorizedOrderView.statusCode !== 403) {
      throw new Error(`Security flaw: Expected 403 Forbidden for cross-user order view, got ${unauthorizedOrderView.statusCode}`);
    }

    // Bob tries to cancel Alex's order
    const unauthorizedCancel = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: `/api/orders/${createdOrder._id}/cancel`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${bobToken}`,
        },
      },
      { reason: 'Fraudulent cancellation attempt' }
    );

    if (unauthorizedCancel.statusCode !== 403) {
      throw new Error(`Security flaw: Expected 403 Forbidden for cross-user order cancellation, got ${unauthorizedCancel.statusCode}`);
    }
    console.log('✅ Broken Object Level Authorization (BOLA) prevented: Access denied with HTTP 403.');

    // TEST 8: Malformed ObjectId Route Parameter Injection
    console.log('\n▶ Test 8: Verifying Malformed ObjectId Parameter Defense...');
    const invalidIdRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/products/invalid-id-or-sql-injection-attempt-drop-table',
      method: 'GET',
    });

    if (invalidIdRes.statusCode !== 400) {
      throw new Error(`Expected 400 for invalid ObjectId format, got ${invalidIdRes.statusCode}`);
    }
    console.log('✅ Invalid ID formats cleanly rejected with HTTP 400 before DB layer.');

    // TEST 9: Weak Password Registration Constraint
    console.log('\n▶ Test 9: Verifying Password Length Constraints...');
    const weakPassRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { name: 'Shorty', email: 'shorty@nexus.com', password: '123' }
    );

    if (weakPassRes.statusCode !== 400) {
      throw new Error(`Expected 400 for password < 6 chars, got ${weakPassRes.statusCode}`);
    }
    console.log('✅ Short passwords cleanly rejected with HTTP 400.');

    console.log('\n🏆 =========================================================');
    console.log('🏆 ALL 9 ADVANCED SECURITY & HARDENING TESTS PASSED 100%!');
    console.log('🏆 =========================================================\n');
    process.exitCode = 0;
  } catch (err) {
    console.error('\n❌ SECURITY TEST FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    if (server) server.close();
    await disconnectDB();
  }
}

runSecurityTestSuite();
