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

async function runCancellationTest() {
  console.log('🧪 =========================================================');
  console.log('🧪 RUNNING TEST: Order Cancellation with Reasons & Restoring');
  console.log('🧪 =========================================================');

  let server;
  const testPort = 5995;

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

    // 2. Fetch product & record initial stock
    const products = await Product.find({}).limit(1);
    const product = products[0];
    const initialStock = product.stock;

    // 3. Place order for 2 items
    console.log('▶ Step 1: Placing order for 2 units...');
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
            product: product._id,
            title: product.title,
            qty: 2,
            image: product.images[0],
            price: product.price,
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
        itemsPrice: product.price * 2,
        totalPrice: product.price * 2,
        paymentMethod: 'Card',
      }
    );
    const orderId = orderRes.data.order._id;

    // Pay for order to deduct stock
    console.log('▶ Step 2: Processing demo payment (deducting stock)...');
    await makeRequest(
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
        transactionId: 'TXN_DEMO_BEFORE_CANCEL',
        cardLast4: '4242',
      }
    );

    // Verify stock was decremented
    const stockAfterPayment = (await Product.findById(product._id)).stock;
    if (stockAfterPayment !== initialStock - 2) {
      throw new Error(`Stock was not decremented properly: ${stockAfterPayment}`);
    }
    console.log(`✅ Stock decremented from ${initialStock} to ${stockAfterPayment}.`);

    // 4. Test Order Cancellation
    console.log('▶ Step 3: Cancelling order with reason & refund options...');
    const cancelRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: `/api/orders/${orderId}/cancel`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      },
      {
        reason: 'Found a better price or deal elsewhere',
        comments: 'Found a weekend special promotion on competitor site',
      }
    );

    if (cancelRes.statusCode !== 200 || cancelRes.data.order.status !== 'Cancelled') {
      throw new Error(`Order cancellation failed: ${JSON.stringify(cancelRes.data)}`);
    }

    if (cancelRes.data.order.refundStatus !== 'REFUNDED') {
      throw new Error(`Refund was not marked as REFUNDED: ${cancelRes.data.order.refundStatus}`);
    }
    console.log('✅ Order successfully cancelled!');
    console.log(`   Status: ${cancelRes.data.order.status}`);
    console.log(`   Reason: "${cancelRes.data.order.cancellationReason}"`);
    console.log(`   Refund Status: ${cancelRes.data.order.refundStatus}`);

    // 5. Verify that inventory stock is restored!
    console.log('▶ Step 4: Verifying inventory restoration (+2 units)...');
    const restoredStock = (await Product.findById(product._id)).stock;
    if (restoredStock !== initialStock) {
      throw new Error(`Inventory stock was not restored: expected ${initialStock}, got ${restoredStock}`);
    }
    console.log(`✅ Inventory stock successfully restored back to ${restoredStock}!`);

    console.log('\n🎉 ORDER CANCELLATION TEST PASSED PERFECTLY!\n');
    process.exitCode = 0;
  } catch (err) {
    console.error('\n❌ CANCELLATION TEST FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    if (server) server.close();
    await disconnectDB();
  }
}

runCancellationTest();
