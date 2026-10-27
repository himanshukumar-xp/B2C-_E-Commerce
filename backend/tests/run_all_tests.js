const { execSync } = require('child_process');
const path = require('path');

const tests = [
  'phase1_health.test.js',
  'phase2_api.test.js',
  'phase4_5_products_orders.test.js',
  'phase6_checkout_payment.test.js',
  'cancellation.test.js',
  'security.test.js',
];

console.log('🚀 ========================================================');
console.log('🚀 RUNNING ALL E-COMMERCE FULL-STACK TEST SUITES');
console.log('🚀 ========================================================\n');

let failed = false;

for (const testFile of tests) {
  const testPath = path.join(__dirname, testFile);
  console.log(`\n▶ Starting Test Suite: ${testFile}...`);
  try {
    execSync(`node "${testPath}"`, { stdio: 'inherit' });
    console.log(`✅ ${testFile} PASSED!\n`);
  } catch (err) {
    console.error(`❌ ${testFile} FAILED!`);
    failed = true;
    break;
  }
}

if (failed) {
  console.error('\n❌ ONE OR MORE TEST SUITES FAILED.\n');
  process.exit(1);
} else {
  console.log('\n🏆 ========================================================');
  console.log('🏆 ALL TEST SUITES PASSED FLAWLESSLY WITH 100% SUCCESS!');
  console.log('🏆 ========================================================\n');
  process.exit(0);
}
