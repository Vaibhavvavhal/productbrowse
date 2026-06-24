# ProductBrowse — Full-Stack Product Catalog

A high-performance product browsing application built with **Node.js**, **Express**, **SQLite**, and a modern frontend UI. Features **cursor-based pagination** over 200,000 products for consistent, fast browsing.

## Tech Stack

| Layer    | Technology                  |
|----------|-----------------------------|
| Backend  | Node.js + Express           |
| Database | SQLite (better-sqlite3)     |
| Frontend | HTML + Tailwind CSS + JS    |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Seed the database with 200,000 products (~10 seconds)
npm run seed

# 3. Start the server
npm start
```

Then open **http://localhost:3000** in your browser.

## Project Structure

```
├── backend/
│   ├── db.js          # Database connection & schema
│   ├── seed.js        # Bulk insert 200k products
│   ├── server.js      # Express API (cursor pagination)
│   ├── database.db    # SQLite database (auto-created)
│   └── .env.example   # Environment variable template
├── frontend/
│   └── index.html     # Product catalog UI
├── package.json
└── README.md
```

## API Endpoints

### `GET /api/products`

| Param      | Type   | Default | Description                          |
|------------|--------|---------|--------------------------------------|
| `category` | string | —       | Filter by category name              |
| `limit`    | number | 20      | Items per page (max 100)             |
| `cursor`   | string | —       | Base64 cursor from previous response |

**Response:**
```json
{
  "data": [{ "id": "...", "name": "...", "category": "...", "price": 49.99, "created_at": "...", "updated_at": "..." }],
  "nextCursor": "base64string",
  "prevCursor": "base64string",
  "total": 200000
}
```

### `GET /api/categories`

Returns distinct categories with product counts.

## Why Cursor Pagination?

| Feature        | Offset/Limit           | Cursor-Based             |
|----------------|------------------------|--------------------------|
| Deep pages     | Slower (scans & skips) | Constant speed (index seek) |
| Data consistency | Duplicates/gaps on insert | Stable anchor point     |
| Jump to page   | ✅ Yes                 | ❌ Sequential only       |
| Best for       | Small datasets         | Large, live datasets     |
