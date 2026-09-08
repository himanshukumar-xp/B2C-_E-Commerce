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

async function runPhase45Test() {
  console.log('🧪 ==========================================================');
  console.log('🧪 RUNNING PHASE 4 & 5 TEST: Discovery, Adding Products & Reviews');
  console.log('🧪 ==========================================================');

  let server;
  const testPort = 5997;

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

    // 2. Test Multi-Attribute Catalog Queries
    console.log('▶ Step 1: Testing combined filters (Category + Max Price)...');
    const filteredRes = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: '/api/products?category=Gaming&maxPrice=150',
      method: 'GET',
    });

    if (filteredRes.statusCode !== 200 || !filteredRes.data.products.every(p => p.price <= 150)) {
      throw new Error(`Filtering by price and category failed: ${JSON.stringify(filteredRes.data)}`);
    }
    console.log(`✅ Combined filter works: ${filteredRes.data.products.length} matching products returned.`);

    // 3. Test Product Creation by User
    console.log('▶ Step 2: Testing User Product Publishing with Dynamic Specs...');
    const createRes = await makeRequest(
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
        title: 'ZenPulse Ambient Desk Lamp',
        category: 'Home & Living',
        brand: 'Sanctuary',
        price: 89.00,
        discountPrice: 69.00,
        stock: 30,
        images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'],
        description: 'Solid brass and matte stone base with dimmable warm ambient 2700K lighting.',
        specs: [
          { key: 'Color Temperature', value: '2700K Warm Amber' },
          { key: 'Materials', value: 'Solid Brushed Brass & Slate' },
        ],
      }
    );

    if (createRes.statusCode !== 201 || !createRes.data.product._id) {
      throw new Error(`Add product failed: ${JSON.stringify(createRes.data)}`);
    }
    const createdProduct = createRes.data.product;
    console.log(`✅ Product created: "${createdProduct.title}" (ID: ${createdProduct._id})`);

    // 4. Test Customer Review Submission
    console.log('▶ Step 3: Testing Customer Review submission...');
    const reviewRes = await makeRequest(
      {
        hostname: 'localhost',
        port: testPort,
        path: `/api/products/${createdProduct._id}/reviews`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      },
      {
        rating: 5,
        comment: 'Outstanding quality and very relaxing light on my workstation!',
      }
    );

    if (reviewRes.statusCode !== 201) {
      throw new Error(`Review submission failed: ${JSON.stringify(reviewRes.data)}`);
    }
    console.log('✅ Review submitted successfully!');

    // 5. Verify Review & Rating Recalculation
    const checkProduct = await makeRequest({
      hostname: 'localhost',
      port: testPort,
      path: `/api/products/${createdProduct._id}`,
      method: 'GET',
    });

    if (checkProduct.data.product.numReviews !== 1 || checkProduct.data.product.rating !== 5) {
      throw new Error(`Review aggregation mismatch: numReviews=${checkProduct.data.product.numReviews}`);
    }
    console.log(`✅ Product rating recalculated: 5.0★ with ${checkProduct.data.product.numReviews} review!`);

    console.log('\n🎉 PHASE 4 & 5 TESTS PASSED PERFECTLY!\n');
    process.exitCode = 0;
  } catch (err) {
    console.error('\n❌ PHASE 4 & 5 TEST FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    if (server) server.close();
    await disconnectDB();
  }
}

runPhase45Test();
