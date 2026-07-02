const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db;

function getDb() {
  if (db) return db;

  const dbPath = process.env.DB_PATH || './data/tankpreise.db';
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  initSchema();
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stations (
      id TEXT PRIMARY KEY,
      name TEXT,
      brand TEXT,
      street TEXT,
      house_number TEXT,
      post_code TEXT,
      place TEXT,
      lat REAL,
      lng REAL,
      is_open INTEGER,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS prices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      station_id TEXT NOT NULL,
      fuel_type TEXT NOT NULL CHECK(fuel_type IN ('e5', 'e10', 'diesel')),
      price REAL NOT NULL,
      fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (station_id) REFERENCES stations(id)
    );

    CREATE INDEX IF NOT EXISTS idx_prices_station_fuel 
      ON prices(station_id, fuel_type);
    CREATE INDEX IF NOT EXISTS idx_prices_fetched_at 
      ON prices(fetched_at);
    CREATE INDEX IF NOT EXISTS idx_prices_station_fuel_time 
      ON prices(station_id, fuel_type, fetched_at);
  `);
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = { getDb, closeDb };
