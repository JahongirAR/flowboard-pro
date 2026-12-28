import { closeDb, getDb } from './database.js';
import { seedDatabase } from './seed.js';

const db = getDb();
seedDatabase(db);
console.log('Database seeded successfully.');
closeDb();
