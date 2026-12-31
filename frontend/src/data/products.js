// Bundled demo catalog (same products as backend/seeder.js).
// Used automatically when the backend API cannot be reached (e.g. the
// Render service is asleep or suspended), so browsing, search and product
// images still work on the Vercel deployment. When the API responds, its
// data is used instead.
export const SAMPLE_PRODUCTS = [
  {
    "_id": "sample-1",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "Aura Pro Wireless ANC Headphones",
    "description": "Wireless headphones with hybrid noise cancellation, 40mm drivers, transparency mode and up to 45 hours of battery life.",
    "price": 299.99,
    "discountPrice": 249.99,
    "category": "Audio & Sound",
    "brand": "AcoustiX",
    "stock": 25,
    "images": [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.9,
    "numReviews": 48,
    "isFeatured": true,
    "specs": [
      {
        "key": "Driver Size",
        "value": "40mm Titanium"
      },
      {
        "key": "Battery Life",
        "value": "Up to 45 hours"
      },
      {
        "key": "Connectivity",
        "value": "Bluetooth 5.3 & 3.5mm Aux"
      },
      {
        "key": "Noise Cancellation",
        "value": "Hybrid ANC (-38dB)"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-2",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "Apex Titanium Smart Watch Ultra",
    "description": "Crafted from aerospace-grade titanium with an edge-to-edge sapphire crystal display. Features dual-frequency GPS, ECG biometric monitoring, 100m water resistance, and 7-day battery life.",
    "price": 399.99,
    "discountPrice": 349,
    "category": "Wearables",
    "brand": "Chronos",
    "stock": 18,
    "images": [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.8,
    "numReviews": 32,
    "isFeatured": true,
    "specs": [
      {
        "key": "Case Material",
        "value": "Aerospace Grade Titanium"
      },
      {
        "key": "Water Rating",
        "value": "10 ATM (100m)"
      },
      {
        "key": "Sensors",
        "value": "ECG, SpO2, Skin Temp, Dual GPS"
      },
      {
        "key": "Battery",
        "value": "Up to 7 Days"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-3",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "Lumix Mechanical RGB Keyboard",
    "description": "Precision mechanical gaming keyboard featuring hot-swappable tactile switches, per-key RGB backlighting, aircraft aluminum frame, and sound-dampening acoustic foam.",
    "price": 159.99,
    "discountPrice": 129.99,
    "category": "Gaming",
    "brand": "Vortex",
    "stock": 30,
    "images": [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.7,
    "numReviews": 24,
    "isFeatured": true,
    "specs": [
      {
        "key": "Switch Type",
        "value": "Gateron Pro Yellow Tactile"
      },
      {
        "key": "Keycaps",
        "value": "Double-shot PBT OEM Profile"
      },
      {
        "key": "Connection",
        "value": "Tri-Mode: 2.4G / BT / USB-C"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-4",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "CyberGrip Ergonomic Wireless Mouse",
    "description": "Ultra-lightweight 58g ergonomic gaming mouse with 26,000 DPI optical sensor, zero-latency wireless transmission, and 90-hour ultra-efficient battery.",
    "price": 89.99,
    "discountPrice": 69.99,
    "category": "Gaming",
    "brand": "Vortex",
    "stock": 40,
    "images": [
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.6,
    "numReviews": 19,
    "isFeatured": false,
    "specs": [
      {
        "key": "DPI Range",
        "value": "100 - 26,000 DPI"
      },
      {
        "key": "Weight",
        "value": "58 grams"
      },
      {
        "key": "Polling Rate",
        "value": "1000Hz (1ms)"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-5",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "Zenith OLED 34\"Curved Gaming Monitor",
    "description": "34-inch QD-OLED ultra-wide monitor, 175Hz refresh rate, 0.03ms response time and 1800R curvature.",
    "price": 899.99,
    "discountPrice": 799.99,
    "category": "Electronics",
    "brand": "VisionCraft",
    "stock": 12,
    "images": [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.9,
    "numReviews": 41,
    "isFeatured": true,
    "specs": [
      {
        "key": "Panel Type",
        "value": "Quantum Dot OLED"
      },
      {
        "key": "Resolution",
        "value": "3440 x 1440 UWQHD"
      },
      {
        "key": "Refresh Rate",
        "value": "175 Hz (0.03ms GtG)"
      },
      {
        "key": "HDR",
        "value": "DisplayHDR True Black 400"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-6",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "Nomad Minimalist Leather Backpack",
    "description": "Handcrafted from full-grain Italian leather with water-resistant waxed canvas lining. Fits laptops up to 16 inches with dedicated padded security pockets and magnetic fidlock buckles.",
    "price": 189,
    "discountPrice": 149,
    "category": "Fashion",
    "brand": "Kanto Goods",
    "stock": 22,
    "images": [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.8,
    "numReviews": 38,
    "isFeatured": true,
    "specs": [
      {
        "key": "Material",
        "value": "Full-Grain Italian Leather"
      },
      {
        "key": "Laptop Compartment",
        "value": "Up to 16\"MacBook Pro"
      },
      {
        "key": "Volume",
        "value": "22 Liters"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-7",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "Vintage Urban Bomber Jacket",
    "description": "Classic collegiate silhouette tailored from insulated waterproof memory fabric with ribbed trims, quilted interior lining, and matte gunmetal zipper accents.",
    "price": 135,
    "discountPrice": 99,
    "category": "Fashion",
    "brand": "Kanto Goods",
    "stock": 35,
    "images": [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.5,
    "numReviews": 15,
    "isFeatured": false,
    "specs": [
      {
        "key": "Outer Shell",
        "value": "100% Water-Resistant Polyester"
      },
      {
        "key": "Lining",
        "value": "Diamond Quilted Thermal Poly"
      },
      {
        "key": "Fit",
        "value": "Relaxed Urban Athletic"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-8",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "AromaPulse Ultrasonic Diffuser & Lamp",
    "description": "Ceramic diffuser with a walnut-wood base and a warm LED light. Can be used as an ultrasonic essential-oil diffuser.",
    "price": 64.99,
    "discountPrice": 49.99,
    "category": "Home & Living",
    "brand": "Sanctuary",
    "stock": 50,
    "images": [
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.7,
    "numReviews": 29,
    "isFeatured": false,
    "specs": [
      {
        "key": "Capacity",
        "value": "300 ml (10hr continuous)"
      },
      {
        "key": "Material",
        "value": "Hand-thrown Ceramic & Solid Walnut"
      },
      {
        "key": "Coverage",
        "value": "Up to 450 sq ft"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-9",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "Nordic Ceramic Coffee Pour-Over Set",
    "description": "Barista-standard hand-dripper kit with double-walled borosilicate glass carafe, matte stoneware dripper cone, and laser-etched reusable micro-mesh filter.",
    "price": 54,
    "discountPrice": 42,
    "category": "Home & Living",
    "brand": "Sanctuary",
    "stock": 28,
    "images": [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.9,
    "numReviews": 22,
    "isFeatured": true,
    "specs": [
      {
        "key": "Capacity",
        "value": "600 ml (2-4 cups)"
      },
      {
        "key": "Carafe Material",
        "value": "Thermal Borosilicate Glass"
      },
      {
        "key": "Filter",
        "value": "Grade 304 Stainless Steel"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-10",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "StudioSound Hi-Fi Bluetooth Speaker",
    "description": "Room-filling panoramic sound powered by 60W bi-amplified stereo speakers, passive radiators for deep bass, and elegant retro brushed brass dials.",
    "price": 219.99,
    "discountPrice": 179.99,
    "category": "Audio & Sound",
    "brand": "AcoustiX",
    "stock": 14,
    "images": [
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.8,
    "numReviews": 36,
    "isFeatured": true,
    "specs": [
      {
        "key": "Power Output",
        "value": "60 Watts RMS"
      },
      {
        "key": "Frequency",
        "value": "45Hz - 22kHz"
      },
      {
        "key": "Battery",
        "value": "20 Hours Portable Playtime"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-11",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "ProVision 4K Ultra Webcam with Ring Light",
    "description": "Crystal clear 4K 60FPS video with dual stereo noise-canceling microphones, AI facial tracking, and an integrated three-level touch-controlled diffuse LED halo light.",
    "price": 119.99,
    "discountPrice": 89.99,
    "category": "Electronics",
    "brand": "VisionCraft",
    "stock": 33,
    "images": [
      "https://images.unsplash.com/photo-1588702547923-7093a6c3ba33?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.6,
    "numReviews": 18,
    "isFeatured": false,
    "specs": [
      {
        "key": "Sensor",
        "value": "Sony STARVIS CMOS 4K"
      },
      {
        "key": "Frame Rate",
        "value": "4K @ 30FPS, 1080p @ 60FPS"
      },
      {
        "key": "Field of View",
        "value": "Adjustable 65° / 78° / 90°"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  },
  {
    "_id": "sample-12",
    "user": {
      "_id": "sample-admin",
      "name": "Nexus Admin",
      "email": "admin@nexus.com",
      "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    "title": "AirPulse True Wireless Earbuds",
    "description": "Compact wireless earbuds with spatial audio tracking, custom 11mm dynamic drivers, IPX7 sweat resistance, and wireless charging case.",
    "price": 129.99,
    "discountPrice": 99.99,
    "category": "Audio & Sound",
    "brand": "AcoustiX",
    "stock": 45,
    "images": [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80"
    ],
    "rating": 4.7,
    "numReviews": 53,
    "isFeatured": false,
    "specs": [
      {
        "key": "Water Resistance",
        "value": "IPX7 certified"
      },
      {
        "key": "Battery Life",
        "value": "8h buds + 24h case"
      },
      {
        "key": "Codecs",
        "value": "AAC, aptX Adaptive, LDAC"
      }
    ],
    "reviews": [
      {
        "user": "sample-customer",
        "name": "Sarah Chen",
        "rating": 5,
        "comment": "Good build quality and fast delivery.",
        "createdAt": "2026-12-31T00:00:00.000Z"
      }
    ],
    "createdAt": "2026-12-31T00:00:00.000Z",
    "updatedAt": "2026-12-31T00:00:00.000Z"
  }
];

export default SAMPLE_PRODUCTS;

// Bundled catalog plus any products the user added on this device while
// the backend was unreachable (see localStore.js).
export function getAllProducts() {
  let local = [];
  try {
    local = JSON.parse(localStorage.getItem('nexus_local_products') || '[]');
  } catch {
    local = [];
  }
  return [...local, ...SAMPLE_PRODUCTS];
}
