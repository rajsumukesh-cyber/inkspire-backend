const app = require('./src/app');
const { PORT } = require('./src/config/constants');

const server = app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 InkSpire REST API Server is running!`);
  console.log(`📡 API Base URL:  http://localhost:${PORT}/api`);
  console.log(`🩺 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`💻 Environment:   ${process.env.NODE_ENV || 'development'}`);
  console.log(`===============================================`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server...');
  server.close(() => {
    console.log('HTTP server closed.');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received: closing server...');
  server.close(() => {
    console.log('Server stopped cleanly.');
    process.exit(0);
  });
});
