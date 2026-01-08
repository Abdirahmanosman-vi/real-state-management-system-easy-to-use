import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import http from 'http';
import path from 'path';
import { Server } from 'socket.io';

import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import ownersRoutes from './routes/owners.js';
import tenantsRoutes from './routes/tenants.js';
import propertiesRoutes from './routes/properties.js';
import dealsRoutes from './routes/deals.js';
import reportsRoutes from './routes/reports.js';
import complaintsRoutes from './routes/complaints.js';
import reviewsRoutes from './routes/reviews.js';
import activitiesRoutes from './routes/activities.js';
import dashboardRoutes from './routes/dashboard.js';
import transactionsRoutes from './routes/transactions.js';
import { notFound, errorHandler } from './middleware/error.js';
import { attachSocket } from './socket.js';

const app = express();

/* =========================
   🔐 SECURITY (FIXED)
   ========================= */

// ❗ DO NOT use helmet() blindly
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // 🔥 FIX
    crossOriginEmbedderPolicy: false, // 🔥 FIX
  })
);

// CORS (API + images)
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

/* =========================
   🧠 MIDDLEWARE
   ========================= */

app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

/* =========================
   📁 STATIC UPLOADS (FIXED)
   ========================= */

const uploadsPath = path.join(process.cwd(), 'src', 'uploads');

app.use(
  '/uploads',
  express.static(uploadsPath, {
    setHeaders: (res) => {
      // 🔥 REQUIRED FOR IMAGES IN <img>
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

/* =========================
   🩺 HEALTH
   ========================= */

app.get('/api/health', (req, res) => res.json({ ok: true }));

/* =========================
   🧩 ROUTES
   ========================= */

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/owners', ownersRoutes);
app.use('/api/tenants', tenantsRoutes);
app.use('/api/properties', propertiesRoutes);
app.use('/api/deals', dealsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/activities', activitiesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/transactions', transactionsRoutes);

/* =========================
   ❌ ERRORS
   ========================= */

app.use(notFound);
app.use(errorHandler);

/* =========================
   🔌 SOCKET.IO
   ========================= */

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});

attachSocket(io);

/* =========================
   🚀 START
   ========================= */

const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log('API listening on', port);
});
