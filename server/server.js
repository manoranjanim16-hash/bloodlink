require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const app = express();

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
app.use(helmet());
const clientOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',').map(origin => origin.trim()).filter(Boolean);
app.use(cors({ origin: clientOrigins }));
app.use(express.json({ limit: '20kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', require('./routes/auth'));
app.get('/api/me', require('./middleware/auth'), (req, res, next) => require('./controllers/auth').me(req, res).catch(next));
app.use('/api/donor', require('./routes/donor'));
app.use('/api/donors', require('./routes/donor'));
app.use('/api/donations', require('./routes/donation'));
app.use('/api/requests', require('./routes/request'));
app.use('/api/transactions', require('./routes/transaction'));
app.use('/api/search-history', require('./routes/searchHistory'));
app.use('/api/notifications', require('./routes/notification'));
app.use('/api/stats', require('./routes/stats'));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
connectDB().then(() => app.listen(port, () => console.log(`Blood Link API listening on ${port}`))).catch(error => {
  console.error('Unable to start server:', error.message);
  process.exitCode = 1;
});
