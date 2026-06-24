/**
 * seed.js — Populates the database with 200,000 realistic product entries.
 *
 * Performance strategy:
 * SQLite is fast at bulk inserts ONLY when wrapped in a transaction.
 * Without a transaction, each INSERT triggers a separate fsync to disk — ~50ms each.
 * That means 200k inserts × 50ms = ~2.7 HOURS.
 *
 * With a single transaction + prepared statement:
 * - One fsync at the end (instead of 200k)
 * - Prepared statement is compiled once, bound & executed 200k times
 * - Result: completes in under 30 seconds
 */

const crypto = require('crypto');
const { createDatabase, saveDatabase } = require('./db');

// ─── Product Name Generation ────────────────────────────────────────────────

const adjectives = [
  'Premium', 'Ultra', 'Classic', 'Modern', 'Sleek', 'Compact', 'Durable',
  'Elegant', 'Turbo', 'Smart', 'Flex', 'Elite', 'Eco', 'Pro', 'Nano',
  'Mega', 'Hyper', 'Vivid', 'Stealth', 'Titan', 'Swift', 'Prime',
  'Crystal', 'Fusion', 'Zenith', 'Nova', 'Apex', 'Blaze', 'Storm', 'Lunar'
];

const nouns = [
  'Widget', 'Gadget', 'Device', 'Tool', 'Gear', 'Kit', 'Module',
  'Unit', 'System', 'Pack', 'Set', 'Hub', 'Drive', 'Core', 'Edge',
  'Blade', 'Shield', 'Pulse', 'Wave', 'Link', 'Bolt', 'Spark',
  'Frame', 'Guard', 'Forge', 'Prism', 'Vault', 'Nexus', 'Arc', 'Flux'
];

const categories = [
  'Electronics', 'Clothing', 'Books', 'Food', 'Sports', 'Home', 'Beauty'
];

// ─── Helper Functions ───────────────────────────────────────────────────────

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Generate a random price between $5.00 and $999.99. */
function randomPrice() {
  return Math.round((Math.random() * (999.99 - 5.00) + 5.00) * 100) / 100;
}

/** Generate a random date within the last 2 years. */
function randomDateInLast2Years() {
  const now = Date.now();
  const twoYearsMs = 2 * 365 * 24 * 60 * 60 * 1000;
  const randomOffset = Math.floor(Math.random() * twoYearsMs);
  return new Date(now - randomOffset).toISOString();
}

/** Generate a product name like "Product-Premium-Widget-83721". */
function generateProductName() {
  const adj = randomFrom(adjectives);
  const noun = randomFrom(nouns);
  const suffix = Math.floor(Math.random() * 100000);
  return `Product-${adj}-${noun}-${suffix}`;
}

// ─── Seed Execution ─────────────────────────────────────────────────────────

async function seed() {
  const TOTAL = 200_000;
  const db = await createDatabase();

  console.log(`🌱 Seeding ${TOTAL.toLocaleString()} products...`);
  const startTime = Date.now();

  // Check if products already exist to avoid duplicate seeding
  const existingResult = db.exec('SELECT COUNT(*) as count FROM products');
  const existingCount = existingResult.length > 0 ? existingResult[0].values[0][0] : 0;
  if (existingCount > 0) {
    console.log(`⚠️  Database already has ${existingCount.toLocaleString()} products. Clearing...`);
    db.run('DELETE FROM products');
  }

  /**
   * BEGIN TRANSACTION: All 200k inserts happen in a single transaction.
   * This is THE critical optimization — one disk write instead of 200k.
   */
  db.run('BEGIN TRANSACTION');

  /**
   * Prepared statement: compiled ONCE, bound & executed 200k times.
   * This avoids SQL parsing overhead on every insert.
   */
  const stmt = db.prepare(
    'INSERT INTO products (id, name, category, price, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );

  for (let i = 0; i < TOTAL; i++) {
    const createdAt = randomDateInLast2Years();
    stmt.run([
      crypto.randomUUID(),
      generateProductName(),
      randomFrom(categories),
      randomPrice(),
      createdAt,
      createdAt
    ]);

    // Progress indicator every 50k rows
    if ((i + 1) % 50000 === 0) {
      console.log(`   Inserted ${(i + 1).toLocaleString()} / ${TOTAL.toLocaleString()}...`);
    }
  }

  stmt.free(); // Release the prepared statement
  db.run('COMMIT');

  // Persist the in-memory database to disk
  saveDatabase(db);

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

  const finalResult = db.exec('SELECT COUNT(*) as count FROM products');
  const finalCount = finalResult[0].values[0][0];
  console.log(`✅ Seeded ${finalCount.toLocaleString()} products in ${elapsed}s`);

  // Print a sample breakdown by category
  const categoryResult = db.exec(
    'SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY count DESC'
  );

  console.log('\n📊 Category breakdown:');
  if (categoryResult.length > 0) {
    categoryResult[0].values.forEach(([category, count]) => {
      console.log(`   ${category.padEnd(15)} ${count.toLocaleString()}`);
    });
  }

  db.close();
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
