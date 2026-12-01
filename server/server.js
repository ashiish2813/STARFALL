require('dotenv').config();
const path = require('path');
const fs = require('fs');
const http = require('http');
const express = require('express');
const cors = require('cors');

const { initializeDatabase } = require('./database/db');
const { seedDatabase } = require('./database/seed');
const { initSocket } = require('./socket/socket');

const authRoutes = require('./routes/authRoutes');
const momentRoutes = require('./routes/momentRoutes');
const reactionRoutes = require('./routes/reactionRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
];

initializeDatabase();
seedDatabase({ force: false });

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'STARFALL API',
    status: 'shining',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/moments', momentRoutes);
app.use('/api/reactions', reactionRoutes);
app.use('/api/users', userRoutes);

// Serve built frontend if present in production
const clientDistPath = path.resolve(__dirname, '../client/dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use('/api/*', (_req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('[STARFALL Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'An unexpected cosmic disturbance occurred.',
  });
});

const server = http.createServer(app);
initSocket(server, allowedOrigins);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`STARFALL server listening on http://localhost:${PORT}`);
  });
}

module.exports = { app, server };
