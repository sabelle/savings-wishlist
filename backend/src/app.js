const express = require('express');
const authRoutes = require('./features/auth/auth.routes');
const itemsRoutes = require('./features/items/items.routes');

const app = express();

app.use('/api/auth', authRoutes);
app.use('/api/items', itemsRoutes);

module.exports = app;
