const orderRepository = require('../repositories/orderRepository');
const { validateCreateOrder, validateStatus } = require('../validation/orderValidator');
const { NotFoundError, ConflictError } = require('../errors');

// Business rule: which status moves are allowed
// const ALLOWED_MOVES = {
//   'Pending':     ['In Progress'],
//   'In Progress': ['Pending', 'Completed', 'On Hold'],
//   'On Hold':     ['In Progress'],
//   'Completed':   [],
// };
const { canMove } = require('../domain/orderStatus');

function listOrders() {
  return orderRepository.list();
}

function createOrder(body) {
  const order = validateCreateOrder(body);   // 1. check (throws 400 if bad)
  return orderRepository.create(order);      // 2. save
}

function updateOrderStatus(id, body) {
  const status = validateStatus(body);                      // 1. check the input
  const current = orderRepository.findById(id);             // 2. load the order
  if (!current) throw new NotFoundError(`Order ${id} not found`);

//   if (!ALLOWED_MOVES[current.status].includes(status)) {    // 3. apply the rule
if (!canMove(current.status, status)) {
    throw new ConflictError(`Cannot change status from "${current.status}" to "${status}"`);
  }
  return orderRepository.updateStatus(id, status);          // 4. save
}

module.exports = { listOrders, createOrder, updateOrderStatus };