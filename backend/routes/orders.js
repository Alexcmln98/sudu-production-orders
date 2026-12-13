const express = require('express');
const orderService = require('../services/orderService');

const router = express.Router();   // a mini-app just for order routes

// GET /api/orders
router.get('/', (req, res) => {
  res.json({ data: orderService.listOrders() });
});

// POST /api/orders
router.post('/', (req, res) => {
  res.status(201).json({ data: orderService.createOrder(req.body) });
});

// PATCH /api/orders/:id
router.patch('/:id', (req, res) => {
  res.json({ data: orderService.updateOrderStatus(Number(req.params.id), req.body) });
});

module.exports = router;