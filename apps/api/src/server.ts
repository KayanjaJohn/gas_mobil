import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { createServer } from 'http';
import path from 'path';
import fs from 'fs';
import AppDataSource from './config/database';
import { initializeSocket } from './config/socket';
import authRoutes from './routes/auth';
import orderRoutes from './routes/orders';
import productRoutes from './routes/products';
import stationRoutes from './routes/stations';
import driverRoutes from './routes/drivers';
import adminRoutes from './routes/admin';
import agentRoutes from './routes/agent';
import deliveryRoutes from './routes/delivery';
import paymentRoutes from './routes/payments';
import walletRoutes from './routes/wallet';
import catalogRoutes from "./routes/catalog";
import uploadRoutes from "./routes/upload";
import notificationRoutes from "./routes/notifications";
import supportRoutes from "./routes/support";
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// ── Socket.IO setup ──────────
initializeSocket(httpServer);

const PORT = Number(process.env.PORT || 5000);

// ── Ensure uploads directory exists ──────────
const uploadsRoot = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
const uploadsDir = path.join(uploadsRoot, "products");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log("[Server] Created uploads directory:", uploadsDir);
}

// ── Security ─────────────────
app.use(helmet({
  // The public website and portals load product image files from api.gas-mobil.com.
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [
  'https://gas-mobil.com',
  'https://www.gas-mobil.com',
  'https://admin.gas-mobil.com',
  'https://agent.gas-mobil.com',
  'https://website.gas-mobil.com',
  'https://gasmobil.ug',
  'https://app.gasmobil.ug',
  process.env.CLIENT_URL,
  process.env.ADMIN_URL,
  process.env.AGENT_URL,
  'https://organic-engine-wp496r7gwqq39pw-3000.app.github.dev',
  'https://organic-engine-wp496r7gwqq39pw-3001.app.github.dev',
  ...configuredOrigins,
].filter((origin): origin is string => Boolean(origin));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header, such as health checks
    // and direct server-to-server requests.
    if (!origin) {
      return callback(null, true);
    }

    // Keep Codespaces origins available during development.
    const isDevelopmentOrigin =
      process.env.NODE_ENV !== 'production' &&
      /^https:\/\/organic-engine-wp496r7gwqq39pw-300[01]\.app\.github\.dev$/.test(origin);

    if (allowedOrigins.includes(origin) || isDevelopmentOrigin) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Rate Limiting ──────────────
// Trust proxy headers (required when behind Nginx, CloudFlare, AWS ALB, etc.)
// so rate limits apply per real user IP, not the proxy's IP
app.set('trust proxy', 1);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 20,                     // 20 attempts per window (was 5 — too aggressive)
  skipSuccessfulRequests: true, // Successful login/register don't count against limit
  message: { success: false, error: 'Too many attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,         // 1 minute
  max: 100,                    // 100 requests per minute
  message: { success: false, error: 'Too many requests. Please slow down.' },
});

// Apply auth limiter ONLY to login and register endpoints
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Apply general API limiter to all /api routes
app.use('/api', apiLimiter);

// ── Body Parsing ───────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Public legal documents (served from the GasMobil API domain) ─────────
const policiesDir = path.resolve(process.cwd(), "public", "policies");
app.use("/policies", express.static(policiesDir, { fallthrough: false, immutable: true, maxAge: "1d" }));


// ── Public mobile application downloads (persistent storage) ─────────
const downloadsDir = path.resolve(
  process.env.DOWNLOADS_DIR || path.join(process.cwd(), "data", "downloads")
);

if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
  console.log("[Server] Created downloads directory:", downloadsDir);
}

app.use(
  "/downloads",
  express.static(downloadsDir, {
    fallthrough: false,
    immutable: true,
    maxAge: "1d",
    setHeaders: (res) => {
      res.setHeader(
        "Content-Type",
        "application/vnd.android.package-archive"
      );
      res.setHeader("Content-Disposition", "attachment");
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);
// ── Static Files ─────────────────
app.use("/uploads", express.static(uploadsRoot, { fallthrough: false, immutable: true, maxAge: "7d" }));
app.use("/api/uploads", express.static(uploadsRoot, { fallthrough: false, immutable: true, maxAge: "7d" }));

// ── Health Check ─────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── API Routes ─────────────────
app.use('/api/auth', authRoutes);
app.use('/api/orders', authMiddleware, orderRoutes);
app.use('/api/products', authMiddleware, productRoutes);
app.use('/api/stations', authMiddleware, stationRoutes);
app.use('/api/driver', authMiddleware, driverRoutes);
app.use('/api/admin', authMiddleware, adminRoutes);
app.use('/api/agent', authMiddleware, agentRoutes);
app.use('/api/delivery', authMiddleware, deliveryRoutes);
app.use('/api/payments', authMiddleware, paymentRoutes);
app.use('/api/wallet', authMiddleware, walletRoutes);
app.use('/api/catalog', authMiddleware, catalogRoutes);
// Upload route: authMiddleware handles JWT, upload route handles multer
app.use('/api/upload', authMiddleware, uploadRoutes);
app.use('/api/notifications', authMiddleware, notificationRoutes);
app.use('/api/support', supportRoutes);

// ── Error Handling ─────────────
app.use(errorHandler);

// ── 404 Handler ────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found', path: req.path, method: req.method });
});

// ── Start Server ───────────────
const startServer = async () => {
  try {
    const required = ['JWT_SECRET', 'REFRESH_SECRET'];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length > 0) {
      console.error(`❌ Missing required env vars: ${missing.join(', ')}`);
      console.error('Generate secrets with: node scripts/generate-secrets.js');
      process.exit(1);
    }

    await AppDataSource.initialize();
    console.log('✅ Database connected');

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error: any) {
    // Avoid logging raw database/driver errors, which may contain connection
    // strings, hostnames, usernames or other deployment configuration.
    console.error('❌ Failed to start server:', {
      name: typeof error?.name === 'string' ? error.name : 'StartupError',
      code: typeof error?.code === 'string' ? error.code : undefined,
      message: 'Startup failed. Check the deployment provider’s private diagnostics.',
    });
    process.exit(1);
  }
};

startServer();