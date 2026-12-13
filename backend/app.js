const express = require('express');
const ordersRouter = require('./routes/orders');
const authRouter = require('./routes/auth');                 // NEW
const requireAuth = require('./middleware/auth');            // NEW
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(express.json());

app.use('/api/auth', authRouter);                            // NEW: open to everyone
app.use('/api/orders', requireAuth, ordersRouter);           // CHANGED: door check first

app.use(errorHandler);

module.exports = app;