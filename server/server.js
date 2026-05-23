const env = require('./src/config/env');
const app = require('./src/app');
const { pool } = require('./src/config/db');

async function start() {
  // Verify DB connection
  try {
    await pool.query('SELECT 1');
    console.log('[DB] Connection established');
  } catch (err) {
    console.error('[DB] Failed to connect:', err.message);
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`[Server] Digital Independence API running on port ${env.PORT}`);
    console.log(`[Server] Environment: ${env.NODE_ENV}`);
    if (env.NODE_ENV === 'development') {
      console.log(`[Server] API: http://localhost:${env.PORT}/api/health`);
    }
  });
}

start();
