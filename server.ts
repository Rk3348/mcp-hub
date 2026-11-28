import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

// Route Handlers
import authRoutes from './server/routes/auth.routes';
import usersRoutes from './server/routes/users.routes';
import farmersRoutes from './server/routes/farmers.routes';
import buyersRoutes from './server/routes/buyers.routes';
import cropsRoutes from './server/routes/crops.routes';
import marketPricesRoutes from './server/routes/marketPrices.routes';
import offersRoutes from './server/routes/offers.routes';
import ordersRoutes from './server/routes/orders.routes';
import escrowRoutes from './server/routes/escrow.routes';
import messagesRoutes from './server/routes/messages.routes';
import notificationsRoutes from './server/routes/notifications.routes';
import analyticsRoutes from './server/routes/analytics.routes';
import paymentsRoutes from './server/routes/payments.routes';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Global Middlewares
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logger for API routes
  app.use('/api', (req, _res, next) => {
    console.log(`[API ${new Date().toISOString().split('T')[1].slice(0, 8)}] ${req.method} ${req.originalUrl}`);
    next();
  });

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'healthy',
      service: 'MCP Hub APMC Direct Market-Farmer Linkage Platform API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      database: process.env.DATABASE_URL ? 'PostgreSQL (Connected)' : 'In-Memory State Store (Active)',
      supportedRoles: ['farmer', 'buyer', 'admin'],
    });
  });

  // REST API Route Endpoints
  app.use('/api/auth', authRoutes);
  app.use('/api/users', usersRoutes);
  app.use('/api/farmers', farmersRoutes);
  app.use('/api/buyers', buyersRoutes);
  app.use('/api/crops', cropsRoutes);
  app.use('/api/market-prices', marketPricesRoutes);
  app.use('/api/offers', offersRoutes);
  app.use('/api/orders', ordersRoutes);
  app.use('/api/escrow', escrowRoutes);
  app.use('/api/messages', messagesRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/payments', paymentsRoutes);

  // 404 handler for API routes
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: 'API endpoint not found',
    });
  });

  // Vite middleware for development vs Static file serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: 3000 },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🌾 MCP Hub Server running on http://0.0.0.0:${PORT}`);
    console.log(`📡 REST APIs live at /api/*`);
    console.log(`🔒 JWT Auth & Role-Based Authorization enabled`);
    console.log(`====================================================`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
