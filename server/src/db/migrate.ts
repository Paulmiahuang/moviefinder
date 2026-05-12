// Migration is now automatic on server start via initDb() in pool.ts.
// This file is a no-op kept for backward compatibility with npm run migrate.
console.log('Migration is handled automatically on server start. No action needed.');
process.exit(0);
