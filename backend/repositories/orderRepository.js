const db = require('../db');   // ".." = go up one folder, to backend/db.js

// The columns we always return, written ONCE
const COLUMNS = `id,
                 product_name AS productName,
                 quantity,
                 status,
                 due_date     AS dueDate,
                 'PO-' || printf('%05d', id) AS orderCode`;
                 

// All orders, earliest due date first
function list() {
  return db
    .prepare(`SELECT ${COLUMNS} FROM production_orders ORDER BY due_date, id`)
    .all();
}

// One order by id (or undefined if it doesn't exist)
function findById(id) {
  return db
    .prepare(`SELECT ${COLUMNS} FROM production_orders WHERE id = ?`)
    .get(id);
}

// Save a new order, return the saved version
function create({ productName, quantity, dueDate }) {
  const result = db
    .prepare('INSERT INTO production_orders (product_name, quantity, due_date) VALUES (?, ?, ?)')
    .run(productName, quantity, dueDate);
  return findById(result.lastInsertRowid);
}

// Change one order's status, return the updated version
function updateStatus(id, status) {
  db.prepare('UPDATE production_orders SET status = ? WHERE id = ?').run(status, id);
  return findById(id);
}

module.exports = { list, findById, create, updateStatus };