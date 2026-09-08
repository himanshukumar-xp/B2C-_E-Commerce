const http = require('http');
const path = require('path');
const { execSync } = require('child_process');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });
process.env.NODE_ENV = 'test';

const { connectDB, disconnectDB } = require('../config/db');
const app = require('../server');

async function runPhase1Test() {
  console.log('🧪 ==========================================');
  console.log('🧪 RUNNING PHASE 1 TEST: Health & Database');
  console.log('🧪 ==========================================');

  let server;
  try {
    // 1. Verify Local Database Connection
    console.log('▶ Step 1: Testing Local MongoDB connection...');
    await connectDB();
    console.log('✅ Local MongoDB connected successfully!');

    // 2. Start Test Express Server
    console.log('▶ Step 2: Testing Express API health check...');
    const testPort = 5999;
    server = await new Promise((resolve) => {
      const s = app.listen(testPort, () => resolve(s));
    });

    // 3. Make HTTP request to /api/health
    const healthData = await new Promise((resolve, reject) => {
      http.get(`http://localhost:${testPort}/api/health`, (res) => {
        let rawData = '';
        res.on('data', (chunk) => { rawData += chunk; });
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, body: JSON.parse(rawData) });
          } catch (e) {
            reject(e);
          }
        });
      }).on('error', reject);
    });

    if (healthData.statusCode !== 200 || healthData.body.status !== 'success') {
      throw new Error(`Health check failed: ${JSON.stringify(healthData)}`);
    }
    console.log('✅ Express Health Check responded with 200 OK:', healthData.body.message);

    // 4. Test Frontend Build Verification
    console.log('▶ Step 3: Verifying React + Vite frontend compilation...');
    const frontendDir = path.join(__dirname, '../../frontend');
    execSync('npm run build', { cwd: frontendDir, stdio: 'pipe' });
    console.log('✅ Frontend builds cleanly without syntax or bundling errors!');

    console.log('\n🎉 PHASE 1 TESTS PASSED PERFECTLY!\n');
    process.exitCode = 0;
  } catch (err) {
    console.error('\n❌ PHASE 1 TEST FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    await disconnectDB();
  }
}

runPhase1Test();
