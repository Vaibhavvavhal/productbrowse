/**
 * server.js — Express API server for the ProductBrowse catalog
 *
 * Provides two endpoints:
 *   GET /api/products   — Paginated product listing with cursor-based pagination
 *   GET /api/categories — Distinct category list with product counts
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * WHY CURSOR-BASED PAGINATION INSTEAD OF OFFSET/LIMIT?
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * OFFSET-based (traditional):
 *   SELECT * FROM products ORDER BY created_at DESC LIMIT 20 OFFSET 1000
 *
 *   Problem 1 — PERFORMANCE: The database must scan and discard 1000 rows
 *   just to start returning results. At OFFSET 190,000 (near the end of our
 *   200k dataset), the database scans 190k rows and throws them away.
 *
 *   Problem 2 — CONSISTENCY: If a new product is inserted while a user is
 *   on page 5, all subsequent pages shift by 1. The user sees duplicates
 *   or skips products entirely.
 *
 * CURSOR-based (what we use):
 *   SELECT * FROM products
 *   WHERE (created_at < '2024-01-15') OR (created_at = '2024-01-15' AND id < 'abc')
 *   ORDER BY created_at DESC, id DESC LIMIT 20
 *
 *   Benefit 1 — PERFORMANCE: With our composite index, this is always an
 *   index seek — O(log n) regardless of which "page" you're on.
 *
 *   Benefit 2 — CONSISTENCY: The cursor anchors to a specific row. Even if
 *   new products are added, the cursor still points to the same position.
 *
 *   Trade-off: No "jump to page N" — only sequential forward/backward.
 *   For a product catalog, this is the right trade-off.
 * ═══════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const { createDatabase, DB_PATH } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ─── Cursor Encoding/Decoding ───────────────────────────────────────────────

/**
 * Encode a cursor to a URL-safe base64 string.
 * The cursor is opaque to the client — they just pass it back.
 */
function encodeCursor(createdAt, id) {
  return Buffer.from(JSON.stringify({ created_at: createdAt, id })).toString('base64');
}

/** Decode a base64 cursor string back to { created_at, id }. */
function decodeCursor(cursorString) {
  if (!cursorString) return null;
  try {
    const parsed = JSON.parse(Buffer.from(cursorString, 'base64').toString('utf-8'));
    if (!parsed.created_at || !parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

// ─── Helper: run sql.js query and return array of objects ───────────────────
function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

function queryOne(db, sql, params = []) {
  const results = queryAll(db, sql, params);
  return results.length > 0 ? results[0] : null;
}

// ─── Start Server ───────────────────────────────────────────────────────────

async function startServer() {
  const db = await createDatabase();
  console.log(`📦 Database loaded: ${DB_PATH}`);

  // ─── GET /api/products ──────────────────────────────────────────────────
  app.get('/api/products', (req, res) => {
    try {
      const category = req.query.category || null;
      let limit = parseInt(req.query.limit, 10) || 20;
      limit = Math.min(Math.max(limit, 1), 100);
      const cursor = decodeCursor(req.query.cursor || null);

      // Build WHERE clause dynamically
      const conditions = [];
      const params = [];

      if (category) {
        conditions.push('category = ?');
        params.push(category);
      }

      // Cursor condition — the heart of cursor-based pagination
      if (cursor) {
        conditions.push('(created_at < ? OR (created_at = ? AND id < ?))');
        params.push(cursor.created_at, cursor.created_at, cursor.id);
      }

      const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

      // Total count (ignoring cursor, for "X of Y" display)
      const countRow = queryOne(db,
        `SELECT COUNT(*) as total FROM products ${category ? 'WHERE category = ?' : ''}`,
        category ? [category] : []
      );
      const total = countRow ? countRow.total : 0;

      // Fetch limit+1 to check if there's a next page
      const rows = queryAll(db,
        `SELECT id, name, category, price, created_at, updated_at FROM products ${whereClause} ORDER BY created_at DESC, id DESC LIMIT ?`,
        [...params, limit + 1]
      );

      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, limit) : rows;

      const nextCursor = hasMore && data.length > 0
        ? encodeCursor(data[data.length - 1].created_at, data[data.length - 1].id)
        : null;

      const prevCursor = req.query.cursor || null;

      res.json({ data, nextCursor, prevCursor, total });
    } catch (err) {
      console.error('Error fetching products:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ─── GET /api/categories ────────────────────────────────────────────────
  app.get('/api/categories', (req, res) => {
    try {
      const categories = queryAll(db,
        'SELECT category as name, COUNT(*) as count FROM products GROUP BY category ORDER BY count DESC'
      );
      res.json(categories);
    } catch (err) {
      console.error('Error fetching categories:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ─── POST /api/products ──────────────────────────────────────────────────
  app.post('/api/products', (req, res) => {
    try {
      const { name, category, price } = req.body;
      if (!name || !category || typeof price !== 'number') {
        return res.status(400).json({ error: 'Missing name, category, or valid price' });
      }

      const crypto = require('crypto');
      const { saveDatabase } = require('./db');
      
      const newProduct = {
        id: crypto.randomUUID(),
        name: String(name),
        category: String(category),
        price: Number(price),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Prepare & run sql.js insert statement
      const stmt = db.prepare(
        'INSERT INTO products (id, name, category, price, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
      );
      stmt.run([
        newProduct.id,
        newProduct.name,
        newProduct.category,
        newProduct.price,
        newProduct.created_at,
        newProduct.updated_at
      ]);
      stmt.free();

      // Persist in-memory state to disk
      saveDatabase(db);

      res.status(201).json(newProduct);
    } catch (err) {
      console.error('Error creating product:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.listen(PORT, () => {
    console.log(`\n🚀 ProductBrowse API running at http://localhost:${PORT}`);
    console.log(`🌐 Frontend: http://localhost:${PORT}\n`);
  });
}

startServer().catch(err => {
  console.error('❌ Server failed to start:', err);
  process.exit(1);
});
