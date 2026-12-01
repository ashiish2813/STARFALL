const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dbPath = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.join(__dirname, 'starfall.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      avatar_color TEXT NOT NULL DEFAULT '#7c3aed',
      bio TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS moments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      display_name TEXT NOT NULL,
      content TEXT NOT NULL CHECK(length(content) > 0 AND length(content) <= 200),
      category TEXT DEFAULT 'Everyday Happiness',
      location TEXT DEFAULT '',
      mood TEXT DEFAULT '',
      star_x REAL NOT NULL,
      star_y REAL NOT NULL,
      star_size REAL NOT NULL DEFAULT 1.0,
      star_tint TEXT NOT NULL DEFAULT 'cyan',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      moment_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      reaction_type TEXT NOT NULL CHECK(reaction_type IN ('love', 'inspiring', 'amazing', 'smile')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (moment_id) REFERENCES moments(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(moment_id, user_id, reaction_type)
    );

    CREATE INDEX IF NOT EXISTS idx_moments_created_at ON moments(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_moments_user_id ON moments(user_id);
    CREATE INDEX IF NOT EXISTS idx_reactions_moment_id ON reactions(moment_id);
    CREATE INDEX IF NOT EXISTS idx_reactions_user_id ON reactions(user_id);
  `);
}

initializeDatabase();

module.exports = {
  db,
  dbPath,
  initializeDatabase,
};
