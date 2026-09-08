const http = require('http');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });
process.env.NODE_ENV = 'test';

const { connectDB, disconnectDB } = require('../config/db');
const app = require('../server');
const seedData = require('../seeder');

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ statusCode: res.statusCode, raw: data });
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

async function runPhase2Test() {
  console.log('🧪 ===================================================');
  console.log('🧪 RUNNING PHASE 2 TEST: Complete Backend REST API Suite');
  console.log('🧪 ===================================================');

  let server;
  const testPort = 5998;

  try {
    await connectDB();
    await seedData();

    server = await new Promise((resolve) => {
      const s = app.listen(testPort, () => resolve(s));
    });
    console.log(`📡 Test server running on port ${testPort}`);

    // Test 1: User Login
    console.log('\n▶ Step 1: Testing User Authentication & JWT Generation...');
    const loginRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { email: 'alex@nexus.com', password: 'alexpassword123' }
    );

    if (loginRes.statusCode !== 200 || !loginRes.data.user.token) {
      throw new Error(`Login failed: ${JSON.stringify(loginRes.data)}`);
    }
    const token = loginRes.data.user.token;
    console.log('✅ Login succeeded! User token received.');

    // Test 2: Product Search and Filtering
    console.log('\n▶ Step 2: Testing Product Catalog, Category & Search Query Filters...');
    const productsRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/products',
      method: 'GET',
    });
    if (productsRes.statusCode !== 200 || productsRes.data.products.length < 10) {
      throw new Error(`Products fetch failed or incomplete: count=${productsRes.data.products?.length}`);
    }
    console.log(`✅ Fetched catalog with ${productsRes.data.products.length} products.`);

    // Category filter test
    const categoryRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/products?category=Gaming',
      method: 'GET',
    });
    const gamingItems = categoryRes.data.products;
    if (categoryRes.statusCode !== 200 || gamingItems.some(p => p.category !== 'Gaming')) {
      throw new Error(`Category filter failed: ${JSON.stringify(gamingItems)}`);
    }
    console.log(`✅ Category filter works: ${gamingItems.length} Gaming products returned.`);

    // Keyword search test
    const searchRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/products?keyword=Aura',
      method: 'GET',
    });
    if (searchRes.statusCode !== 200 || !searchRes.data.products.some(p => p.title.includes('Aura'))) {
      throw new Error('Keyword search for "Aura" failed');
    }
    console.log('✅ Search query works: Found matching product by title keyword.');

    // Test 3: Product Creation by User
    console.log('\n▶ Step 3: Testing Product Creation (User/Seller Adding a Product)...');
    const newProductRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/products',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      },
      {
        title: 'Quantum Neo Mechanical Numpad',
        description: 'CNC anodized aluminum numpad with gasket mount and Bluetooth 5.2.',
        price: 79.99,
        discountPrice: 69.99,
        category: 'Gaming',
        brand: 'Vortex',
        stock: 15,
        images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'],
        specs: [{ key: 'Mounting', value: 'Gasket' }],
      }
    );

    if (newProductRes.statusCode !== 201 || !newProductRes.data.product._id) {
      throw new Error(`Create product failed: ${JSON.stringify(newProductRes.data)}`);
    }
    const createdProduct = newProductRes.data.product;
    console.log(`✅ Product created successfully: "${createdProduct.title}" (ID: ${createdProduct._id})`);

    // Test 4: Order Creation & Demo Payment Processing
    console.log('\n▶ Step 4: Testing Order Placement & Demo Payment Processing...');
    const orderRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      },
      {
        orderItems: [
          {
            product: createdProduct._id,
            title: createdProduct.title,
            qty: 2,
            image: createdProduct.images[0],
            price: createdProduct.discountPrice || createdProduct.price,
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
        paymentMethod: 'Card',
        itemsPrice: 139.98,
        taxPrice: 11.20,
        shippingPrice: 0.00,
        totalPrice: 151.18,
      }
    );

    if (orderRes.statusCode !== 201 || !orderRes.data.order._id) {
      throw new Error(`Order placement failed: ${JSON.stringify(orderRes.data)}`);
    }
    const orderId = orderRes.data.order._id;
    console.log(`✅ Order placed: ID ${orderId} (Status: ${orderRes.data.order.status}, isPaid: ${orderRes.data.order.isPaid})`);

    // Execute Demo Payment
    console.log('\n▶ Step 5: Simulating Demo Payment Execution...');
    const payRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: `/api/orders/${orderId}/pay`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      },
      {
        paymentMethod: 'Card',
        transactionId: 'DEMO_TXN_TEST_CARD_4242',
        cardLast4: '4242',
        payerName: 'Alex Johnson',
      }
    );

    if (payRes.statusCode !== 200 || !payRes.data.order.isPaid || payRes.data.order.status !== 'Processing') {
      throw new Error(`Demo payment execution failed: ${JSON.stringify(payRes.data)}`);
    }
    console.log('✅ Demo Payment confirmed! Order marked as Paid, status = Processing.');

    // Verify stock reduction
    const checkProductRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: `/api/products/${createdProduct._id}`,
      method: 'GET',
    });
    if (checkProductRes.data.product.stock !== 13) {
      throw new Error(`Stock deduction mismatch: expected 13, got ${checkProductRes.data.product.stock}`);
    }
    console.log(`✅ Inventory automatically decremented from 15 to ${checkProductRes.data.product.stock}!`);

    // Verify user order history
    const myOrdersRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/orders/myorders',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (myOrdersRes.statusCode !== 200 || myOrdersRes.data.orders.length < 2) {
      throw new Error(`Order history retrieval failed: ${JSON.stringify(myOrdersRes.data)}`);
    }
    console.log(`✅ User order history verified: ${myOrdersRes.data.orders.length} orders found.`);

    console.log('\n🎉 ALL PHASE 2 REST API & DATABASE TESTS PASSED WITH 100% SUCCESS!\n');
    process.exitCode = 0;
  } catch (err) {
    console.error('\n❌ PHASE 2 TEST FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    if (server) server.close();
    await disconnectDB();
  }
}

runPhase2Test();
