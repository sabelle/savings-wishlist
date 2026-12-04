const express = require('express');
const authRoutes = require('./features/auth/auth.routes');
const itemRoutes = require('./features/items/items.routes');

const app = express();

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);

module.exports = app;
