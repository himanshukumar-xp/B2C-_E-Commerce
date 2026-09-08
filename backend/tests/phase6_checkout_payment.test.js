const http = require('http');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });
process.env.NODE_ENV = 'test';

const { connectDB, disconnectDB } = require('../config/db');
const app = require('../server');
const seedData = require('../seeder');
const Product = require('../models/Product');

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

async function runPhase6Test() {
  console.log('🧪 ================================================================');
  console.log('🧪 RUNNING PHASE 6 TEST: Cart, Checkout & Demo Payment Gateway Flow');
  console.log('🧪 ================================================================');

  let server;
  const testPort = 5996;

  try {
    await connectDB();
    await seedData();

    server = await new Promise((resolve) => {
      const s = app.listen(testPort, () => resolve(s));
    });

    // 1. Authenticate user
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
    const token = loginRes.data.user.token;

    // 2. Fetch a test product
    const products = await Product.find({}).limit(2);
    const product1 = products[0];
    const initialStock = product1.stock;

    // 3. Place Order with Discount Code
    console.log('▶ Step 1: Placing order with items & 20% discount applied...');
    const orderItems = [
      {
        product: product1._id,
        title: product1.title,
        qty: 2,
        image: product1.images[0],
        price: product1.discountPrice || product1.price,
      },
    ];

    const subtotal = orderItems[0].price * 2;
    const discount = Number((subtotal * 0.2).toFixed(2));
    const tax = Number(((subtotal - discount) * 0.08).toFixed(2));
    const total = Number((subtotal - discount + tax).toFixed(2));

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
        orderItems,
        shippingAddress: {
          fullName: 'Alex Johnson',
          address: '100 Market St',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
          country: 'United States',
          phone: '+1 (555) 019-2834',
        },
        itemsPrice: subtotal,
        discountAmount: discount,
        taxPrice: tax,
        shippingPrice: 0,
        totalPrice: total,
        paymentMethod: 'Card',
      }
    );

    if (orderRes.statusCode !== 201 || !orderRes.data.order._id) {
      throw new Error(`Order placement failed: ${JSON.stringify(orderRes.data)}`);
    }
    const orderId = orderRes.data.order._id;
    console.log(`✅ Order initialized: ID ${orderId} | Total Due: $${total} (Status: ${orderRes.data.order.status})`);

    // 4. Simulate Demo Payment Gateway (Card Simulation)
    console.log('▶ Step 2: Executing Demo Payment via Simulated Card Gateway...');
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
        transactionId: `TXN_DEMO_${Date.now()}`,
        cardLast4: '4242',
        payerName: 'Alex Johnson',
      }
    );

    if (payRes.statusCode !== 200 || !payRes.data.order.isPaid || payRes.data.order.status !== 'Processing') {
      throw new Error(`Payment processing failed: ${JSON.stringify(payRes.data)}`);
    }
    console.log('✅ Demo Payment Authorized & Confirmed!');
    console.log(`   Transaction ID: ${payRes.data.order.paymentResult.id}`);
    console.log(`   Status: ${payRes.data.order.status}`);
    console.log(`   Paid At: ${payRes.data.order.paidAt}`);

    // 5. Verify Inventory Decrement
    console.log('▶ Step 3: Verifying automated stock reduction...');
    const updatedProduct = await Product.findById(product1._id);
    if (updatedProduct.stock !== initialStock - 2) {
      throw new Error(`Stock deduction failed: expected ${initialStock - 2}, got ${updatedProduct.stock}`);
    }
    console.log(`✅ Stock accurately reduced from ${initialStock} to ${updatedProduct.stock}!`);

    console.log('\n🎉 PHASE 6 TESTS PASSED PERFECTLY!\n');
    process.exitCode = 0;
  } catch (err) {
    console.error('\n❌ PHASE 6 TEST FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    if (server) server.close();
    await disconnectDB();
  }
}

runPhase6Test();
