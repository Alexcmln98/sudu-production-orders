const { ValidationError } = require('../errors');

const { STATUSES } = require('../domain/orderStatus');

// Check a new order. Throws if anything is wrong; returns cleaned values if OK.
function validateCreateOrder(body) {
  const { productName, quantity, dueDate } = body || {};
  const errors = {};

  if (typeof productName !== 'string' || productName.trim() === '') {
    errors.productName = 'Product name is required';
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    errors.quantity = 'Quantity must be a whole number greater than 0';
  }
  const today = new Date().toISOString().slice(0, 10);
  if (typeof dueDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    errors.dueDate = 'Due date must be in YYYY-MM-DD format';
  } else if (dueDate < today) {
    errors.dueDate = 'Due date cannot be in the past';
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
  return { productName: productName.trim(), quantity, dueDate };
}

// Check a status update
function validateStatus(body) {
  const status = body && body.status;
  if (!STATUSES.includes(status)) {
    throw new ValidationError({ status: `Status must be one of: ${STATUSES.join(', ')}` });
  }
  return status;
}

module.exports = { validateCreateOrder, validateStatus, STATUSES };