const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const { connectDB, disconnectDB } = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

dotenv.config({ path: path.join(__dirname, '.env') });

const sampleProducts = [
  {
    title: 'Aura Pro Wireless ANC Headphones',
    description: 'Immerse yourself in pristine studio-grade acoustics. Engineered with hybrid active noise cancellation, custom 40mm titanium drivers, transparency mode, and an industry-leading 45-hour battery life.',
    price: 299.99,
    discountPrice: 249.99,
    category: 'Audio & Sound',
    brand: 'AcoustiX',
    stock: 25,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.9,
    numReviews: 48,
    isFeatured: true,
    specs: [
      { key: 'Driver Size', value: '40mm Titanium' },
      { key: 'Battery Life', value: 'Up to 45 hours' },
      { key: 'Connectivity', value: 'Bluetooth 5.3 & 3.5mm Aux' },
      { key: 'Noise Cancellation', value: 'Hybrid ANC (-38dB)' },
    ],
  },
  {
    title: 'Apex Titanium Smart Watch Ultra',
    description: 'Crafted from aerospace-grade titanium with an edge-to-edge sapphire crystal display. Features dual-frequency GPS, ECG biometric monitoring, 100m water resistance, and 7-day battery life.',
    price: 399.99,
    discountPrice: 349.00,
    category: 'Wearables',
    brand: 'Chronos',
    stock: 18,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.8,
    numReviews: 32,
    isFeatured: true,
    specs: [
      { key: 'Case Material', value: 'Aerospace Grade Titanium' },
      { key: 'Water Rating', value: '10 ATM (100m)' },
      { key: 'Sensors', value: 'ECG, SpO2, Skin Temp, Dual GPS' },
      { key: 'Battery', value: 'Up to 7 Days' },
    ],
  },
  {
    title: 'Lumix Mechanical RGB Keyboard',
    description: 'Precision mechanical gaming keyboard featuring hot-swappable tactile switches, per-key RGB backlighting, aircraft aluminum frame, and sound-dampening acoustic foam.',
    price: 159.99,
    discountPrice: 129.99,
    category: 'Gaming',
    brand: 'Vortex',
    stock: 30,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.7,
    numReviews: 24,
    isFeatured: true,
    specs: [
      { key: 'Switch Type', value: 'Gateron Pro Yellow Tactile' },
      { key: 'Keycaps', value: 'Double-shot PBT OEM Profile' },
      { key: 'Connection', value: 'Tri-Mode: 2.4G / BT / USB-C' },
    ],
  },
  {
    title: 'CyberGrip Ergonomic Wireless Mouse',
    description: 'Ultra-lightweight 58g ergonomic gaming mouse with 26,000 DPI optical sensor, zero-latency wireless transmission, and 90-hour ultra-efficient battery.',
    price: 89.99,
    discountPrice: 69.99,
    category: 'Gaming',
    brand: 'Vortex',
    stock: 40,
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.6,
    numReviews: 19,
    isFeatured: false,
    specs: [
      { key: 'DPI Range', value: '100 - 26,000 DPI' },
      { key: 'Weight', value: '58 grams' },
      { key: 'Polling Rate', value: '1000Hz (1ms)' },
    ],
  },
  {
    title: 'Zenith OLED 34" Curved Gaming Monitor',
    description: 'Breathtaking 34-inch QD-OLED ultra-wide monitor with 175Hz refresh rate, 0.03ms response time, 99.3% DCI-P3 color gamut, and immersive 1800R curvature.',
    price: 899.99,
    discountPrice: 799.99,
    category: 'Electronics',
    brand: 'VisionCraft',
    stock: 12,
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.9,
    numReviews: 41,
    isFeatured: true,
    specs: [
      { key: 'Panel Type', value: 'Quantum Dot OLED' },
      { key: 'Resolution', value: '3440 x 1440 UWQHD' },
      { key: 'Refresh Rate', value: '175 Hz (0.03ms GtG)' },
      { key: 'HDR', value: 'DisplayHDR True Black 400' },
    ],
  },
  {
    title: 'Nomad Minimalist Leather Backpack',
    description: 'Handcrafted from full-grain Italian leather with water-resistant waxed canvas lining. Fits laptops up to 16 inches with dedicated padded security pockets and magnetic fidlock buckles.',
    price: 189.00,
    discountPrice: 149.00,
    category: 'Fashion',
    brand: 'Kanto Goods',
    stock: 22,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.8,
    numReviews: 38,
    isFeatured: true,
    specs: [
      { key: 'Material', value: 'Full-Grain Italian Leather' },
      { key: 'Laptop Compartment', value: 'Up to 16" MacBook Pro' },
      { key: 'Volume', value: '22 Liters' },
    ],
  },
  {
    title: 'Vintage Urban Bomber Jacket',
    description: 'Classic collegiate silhouette tailored from insulated waterproof memory fabric with ribbed trims, quilted interior lining, and matte gunmetal zipper accents.',
    price: 135.00,
    discountPrice: 99.00,
    category: 'Fashion',
    brand: 'Kanto Goods',
    stock: 35,
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.5,
    numReviews: 15,
    isFeatured: false,
    specs: [
      { key: 'Outer Shell', value: '100% Water-Resistant Polyester' },
      { key: 'Lining', value: 'Diamond Quilted Thermal Poly' },
      { key: 'Fit', value: 'Relaxed Urban Athletic' },
    ],
  },
  {
    title: 'AromaPulse Ultrasonic Diffuser & Lamp',
    description: 'Sculpted from handcrafted ceramic and natural walnut wood. Emits soothing ambient ambient LED warmth alongside whisper-quiet ultrasonic essential oil diffusion for optimal tranquility.',
    price: 64.99,
    discountPrice: 49.99,
    category: 'Home & Living',
    brand: 'Sanctuary',
    stock: 50,
    images: [
      'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.7,
    numReviews: 29,
    isFeatured: false,
    specs: [
      { key: 'Capacity', value: '300 ml (10hr continuous)' },
      { key: 'Material', value: 'Hand-thrown Ceramic & Solid Walnut' },
      { key: 'Coverage', value: 'Up to 450 sq ft' },
    ],
  },
  {
    title: 'Nordic Ceramic Coffee Pour-Over Set',
    description: 'Barista-standard hand-dripper kit with double-walled borosilicate glass carafe, matte stoneware dripper cone, and laser-etched reusable micro-mesh filter.',
    price: 54.00,
    discountPrice: 42.00,
    category: 'Home & Living',
    brand: 'Sanctuary',
    stock: 28,
    images: [
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.9,
    numReviews: 22,
    isFeatured: true,
    specs: [
      { key: 'Capacity', value: '600 ml (2-4 cups)' },
      { key: 'Carafe Material', value: 'Thermal Borosilicate Glass' },
      { key: 'Filter', value: 'Grade 304 Stainless Steel' },
    ],
  },
  {
    title: 'StudioSound Hi-Fi Bluetooth Speaker',
    description: 'Room-filling panoramic sound powered by 60W bi-amplified stereo speakers, passive radiators for deep bass, and elegant retro brushed brass dials.',
    price: 219.99,
    discountPrice: 179.99,
    category: 'Audio & Sound',
    brand: 'AcoustiX',
    stock: 14,
    images: [
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.8,
    numReviews: 36,
    isFeatured: true,
    specs: [
      { key: 'Power Output', value: '60 Watts RMS' },
      { key: 'Frequency', value: '45Hz - 22kHz' },
      { key: 'Battery', value: '20 Hours Portable Playtime' },
    ],
  },
  {
    title: 'ProVision 4K Ultra Webcam with Ring Light',
    description: 'Crystal clear 4K 60FPS video with dual stereo noise-canceling microphones, AI facial tracking, and an integrated three-level touch-controlled diffuse LED halo light.',
    price: 119.99,
    discountPrice: 89.99,
    category: 'Electronics',
    brand: 'VisionCraft',
    stock: 33,
    images: [
      'https://images.unsplash.com/photo-1588702547923-7093a6c3ba33?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.6,
    numReviews: 18,
    isFeatured: false,
    specs: [
      { key: 'Sensor', value: 'Sony STARVIS CMOS 4K' },
      { key: 'Frame Rate', value: '4K @ 30FPS, 1080p @ 60FPS' },
      { key: 'Field of View', value: 'Adjustable 65° / 78° / 90°' },
    ],
  },
  {
    title: 'AirPulse True Wireless Earbuds',
    description: 'Compact wireless earbuds with spatial audio tracking, custom 11mm dynamic drivers, IPX7 sweat resistance, and wireless charging case.',
    price: 129.99,
    discountPrice: 99.99,
    category: 'Audio & Sound',
    brand: 'AcoustiX',
    stock: 45,
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80',
    ],
    rating: 4.7,
    numReviews: 53,
    isFeatured: false,
    specs: [
      { key: 'Water Resistance', value: 'IPX7 certified' },
      { key: 'Battery Life', value: '8h buds + 24h case' },
      { key: 'Codecs', value: 'AAC, aptX Adaptive, LDAC' },
    ],
  },
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('🧹 Clearing previous collections...');
    await Order.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});

    console.log('👤 Seeding default users...');
    const adminUser = await User.create({
      name: 'Nexus Admin',
      email: 'admin@nexus.com',
      password: 'adminpassword123',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      phone: '+1 (555) 019-2834',
      address: {
        street: '742 Evergreen Terrace',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94103',
        country: 'United States',
      },
    });

    const demoCustomer = await User.create({
      name: 'Alex Johnson',
      email: 'alex@nexus.com',
      password: 'alexpassword123',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      phone: '+1 (555) 987-6543',
      address: {
        street: '100 Market Street, Suite 400',
        city: 'Seattle',
        state: 'WA',
        postalCode: '98101',
        country: 'United States',
      },
    });

    console.log(`✅ Users created: Admin (${adminUser.email}) and Demo Customer (${demoCustomer.email})`);

    console.log('📦 Seeding products catalog...');
    const productsWithUser = sampleProducts.map((p) => ({
      ...p,
      user: adminUser._id,
      reviews: [
        {
          name: 'Sarah Chen',
          rating: 5,
          comment: 'Absolutely phenomenal build quality and performance! Fast shipping too.',
          user: demoCustomer._id,
        },
      ],
    }));

    const createdProducts = await Product.insertMany(productsWithUser);
    console.log(`✅ Seeded ${createdProducts.length} rich products successfully!`);

    // Create a demo historical order for Alex so order history isn't empty!
    console.log('🧾 Creating demo historical order...');
    await Order.create({
      user: demoCustomer._id,
      orderItems: [
        {
          product: createdProducts[0]._id,
          title: createdProducts[0].title,
          qty: 1,
          image: createdProducts[0].images[0],
          price: createdProducts[0].discountPrice || createdProducts[0].price,
        },
      ],
      shippingAddress: {
        fullName: demoCustomer.name,
        address: demoCustomer.address.street,
        city: demoCustomer.address.city,
        postalCode: demoCustomer.address.postalCode,
        country: demoCustomer.address.country,
        phone: demoCustomer.phone,
      },
      paymentMethod: 'Card',
      paymentResult: {
        id: 'DEMO_TXN_SEED_99182',
        status: 'COMPLETED',
        update_time: new Date(Date.now() - 86400000 * 2).toISOString(),
        email_address: demoCustomer.email,
        cardLast4: '4242',
      },
      itemsPrice: 249.99,
      taxPrice: 20.00,
      shippingPrice: 0.00,
      totalPrice: 269.99,
      isPaid: true,
      paidAt: new Date(Date.now() - 86400000 * 2),
      status: 'Delivered',
      isDelivered: true,
      deliveredAt: new Date(Date.now() - 86400000),
    });
    console.log('✅ Demo order created!');

    console.log('🎉 Database seeding complete!');
    if (process.argv[1] && process.argv[1].endsWith('seeder.js')) {
      await disconnectDB();
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Error during seeding:', error.message);
    if (process.argv[1] && process.argv[1].endsWith('seeder.js')) {
      await disconnectDB();
      process.exit(1);
    }
    throw error;
  }
};

if (process.argv[1] && process.argv[1].endsWith('seeder.js')) {
  seedData();
}

module.exports = seedData;
