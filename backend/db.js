/**
 * db.js — Database connection and schema initialization
 *
 * Uses sql.js (pure JavaScript SQLite compiled via Emscripten).
 * Unlike better-sqlite3, this requires NO native C++ build tools.
 *
 * sql.js is asynchronous at initialization (loading the WASM binary),
 * so this module exports a Promise that resolves to the database instance.
 * All consumers must `await` the import: const db = await require('./db');
 */

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

// Resolve the database file path relative to this module
const DB_PATH = path.join(__dirname, 'database.db');

/**
 * Initialize and return the SQLite database.
 * - If database.db exists on disk, load it into memory
 * - Otherwise, create a fresh in-memory database
 * - Either way, ensure the schema and indexes exist
 */
async function createDatabase() {
  const SQL = await initSqlJs();

  let db;
  if (fs.existsSync(DB_PATH)) {
    // Load existing database from disk into memory
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    // Create a fresh in-memory database
    db = new SQL.Database();
  }

  /**
   * Initialize the products table.
   *
   * Schema notes:
   * - id: TEXT primary key using UUIDs for distributed-safe IDs
   * - name: The display name of the product
   * - category: Used for filtering (Electronics, Clothing, Books, etc.)
   * - price: Stored as REAL (floating point) for currency values
   * - created_at: ISO 8601 timestamp string, used as the primary sort key
   * - updated_at: ISO 8601 timestamp string for tracking modifications
   */
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  /**
   * Composite index for cursor-based pagination.
   *
   * Our API sorts by (created_at DESC, id DESC) and the cursor query uses:
   *   WHERE (created_at < ?) OR (created_at = ? AND id < ?)
   *
   * Without this index, SQLite does a full table scan on 200k rows.
   * With it, the query becomes an efficient index seek — O(log n).
   */
  db.run(`
    CREATE INDEX IF NOT EXISTS idx_products_cursor
    ON products (created_at DESC, id DESC)
  `);

  return db;
}

/**
 * Save the in-memory database to disk.
 * Must be called after any write operations to persist changes.
 */
function saveDatabase(db) {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

module.exports = { createDatabase, saveDatabase, DB_PATH };
