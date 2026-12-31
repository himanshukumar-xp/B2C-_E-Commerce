const express = require('express');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const { connectDB, disconnectDB } = require('./config/db');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
// Behind Render/Vercel's proxy: trust the first hop so req.ip is the real
// client IP. Without this every visitor shares the proxy's IP rate-limit bucket.
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Connect to Database in non-test mode & auto-seed if empty
if (process.env.NODE_ENV !== 'test') {
  connectDB().then(async () => {
    try {
      const Product = require('./models/Product');
      const count = await Product.countDocuments();
      if (count === 0) {
        console.log('No products found in database. Auto-seeding initial catalog...');
        const seedData = require('./seeder');
        await seedData();
      }
    } catch (e) {
      console.warn('Auto-seed check note:', e.message);
    }
  }).catch(err => {
    console.error('Initial DB connection failed:', err);
  });
}

const {
  helmetMiddleware,
  apiLimiter,
  authLimiter,
  sanitizeInput,
} = require('./middleware/security');

// Disable X-Powered-By header to prevent fingerprinting
app.disable('x-powered-by');

// Security Headers
app.use(helmetMiddleware);

// Gzip responses (product lists are the biggest payloads)
app.use(compression());

// CORS configuration - dynamic origin matching and credential support
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5000',
];
if (process.env.CLIENT_URL) {
  // CLIENT_URL may be a single origin or a comma-separated list
  allowedOrigins.push(...process.env.CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean));
}

app.use(cors({
  origin: (origin, callback) => {
    let isVercelOrigin = false;
    if (origin) {
      try {
        isVercelOrigin = new URL(origin).hostname.endsWith('.vercel.app');
      } catch (e) {
        isVercelOrigin = false;
      }
    }
    if (!origin || allowedOrigins.includes(origin) || isVercelOrigin || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-test-rate-limit'],
}));

// Body parser with strict payload size limits to prevent volumetric attacks
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Input sanitization against NoSQL injection
app.use(sanitizeInput);

// Rate limiting on API and Auth routes
app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Root route, so visiting the deployed API URL does not look like an error
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Nexus Store API is running',
    health: '/api/health',
  });
});

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Nexus E-Commerce API is running smoothly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Import and mount routes when ready
try {
  const authRoutes = require('./routes/authRoutes');
  app.use('/api/auth', authRoutes);
} catch (e) {
  // Routes will be registered as phases progress
}

try {
  const productRoutes = require('./routes/productRoutes');
  app.use('/api/products', productRoutes);
} catch (e) {
  // Routes will be registered as phases progress
}

try {
  const orderRoutes = require('./routes/orderRoutes');
  app.use('/api/orders', orderRoutes);
} catch (e) {
  // Routes will be registered as phases progress
}

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route Not Found - ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  const statusCode =
    err.message === 'Blocked by CORS policy' ? 403 : res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

let server;
// On Vercel the exported app is used as a serverless handler, so don't listen on a port there.
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  server = app.listen(PORT, () => {
    console.log(`Nexus E-Commerce Server running on http://localhost:${PORT}`);
  });
  // Keep connections alive a bit longer than typical load-balancer idle timeouts
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nGracefully shutting down...');
  if (server) server.close();
  await disconnectDB();
  process.exit(0);
});

module.exports = app;
