/**
 * HTTP Server Bootstrap Entrypoint
 */
const app = require('./app');
const config = require('./config/env');
const { connectDB, closeDB } = require('./config/db');

async function startServer() {
  // Connect to native MongoDB driver
  await connectDB();

  const server = app.listen(config.port, () => {
    console.log(`====================================================`);
    console.log(`  CLASSIO RESTAURANT MANAGEMENT SYSTEM — SERVER`);
    console.log(`  Environment: ${config.env}`);
    console.log(`  Port:        ${config.port}`);
    console.log(`  Health API:  http://localhost:${config.port}/api/health`);
    console.log(`====================================================`);
  });

  // Graceful shutdown handling
  const shutdown = async (signal) => {
    console.log(`\n[Server ${signal}] Shutting down gracefully...`);
    server.close(async () => {
      await closeDB();
      console.log('[Server Closed] Process terminated cleanly.');
      process.exit(0);
    });

    // Force exit after 10s if hanging
    setTimeout(() => {
      console.error('[Server Force Exit] Timed out waiting for connections to close.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[Server Fatal] Failed to bootstrap server:', err);
  process.exit(1);
});
