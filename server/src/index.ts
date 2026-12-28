import { createApp } from './app.js';
import { config } from './config.js';
import { closeDb, getDb } from './db/database.js';
import { seedDatabase } from './db/seed.js';

const db = getDb();
seedDatabase(db);

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`🚀 FlowBoard Pro API running at http://localhost:${config.port}`);
  console.log(`   SQLite database: ${config.dbPath}`);
  console.log(`   Demo account: demo@flowboard.dev / Demo1234!`);
});

function shutdown() {
  console.log('\nShutting down gracefully...');
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
