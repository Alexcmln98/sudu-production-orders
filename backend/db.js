const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const bcrypt = require('bcryptjs');

// 1. Choose where the database lives:
//    - in tests  → ':memory:' (temporary, in RAM, gone when the tests end)
//    - otherwise → DB_PATH from .env, or data/orders.db
const dbPath =
  process.env.NODE_ENV === 'test' ? ':memory:' : process.env.DB_PATH || 'data/orders.db';

if (dbPath !== ':memory:') {
  fs.mkdirSync('data', { recursive: true });   // only needed for a real file
}
const db = new DatabaseSync(dbPath);
// 2. Create the table, only if it doesn't exist yet
db.exec(`
  CREATE TABLE IF NOT EXISTS production_orders (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name TEXT    NOT NULL,
    quantity     INTEGER NOT NULL CHECK (quantity > 0),
    status       TEXT    NOT NULL DEFAULT 'Pending'
                 CHECK (status IN ('Pending', 'In Progress', 'On Hold', 'Completed')),
    due_date     TEXT    NOT NULL
  )
`);

// 3. If the table is empty, add 3 sample orders
const { count } = db.prepare('SELECT COUNT(*) AS count FROM production_orders').get();
if (count === 0) {
  const insert = db.prepare(
    'INSERT INTO production_orders (product_name, quantity, due_date) VALUES (?, ?, ?)'
  );
  insert.run('Steel Shaft 40mm', 250, '2026-12-20');
  insert.run('PCB Controller v3', 1200, '2026-12-15');
  insert.run('Gear Assembly G7', 80, '2027-01-05');
    if (process.env.NODE_ENV !== 'test') console.log('Added 3 sample orders');
}

// 4. Users table + one demo user
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL
  )
`);

const demoUsername = process.env.DEMO_USERNAME || 'manager';
const demoPassword = process.env.DEMO_PASSWORD || 'sudu2026';
const userExists = db.prepare('SELECT 1 FROM users WHERE username = ?').get(demoUsername);
if (!userExists) {
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(demoUsername, bcrypt.hashSync(demoPassword, 10));
}

module.exports = db;   // let other files use this database