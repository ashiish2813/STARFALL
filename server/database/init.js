require('dotenv').config();
const { initializeDatabase, dbPath } = require('./db');

initializeDatabase();
console.log(`STARFALL SQLite database initialized at: ${dbPath}`);
