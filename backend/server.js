require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const wasteRoutes = require('./routes/waste');
const paymentRoutes = require('./routes/payment');
const adminRoutes = require('./routes/admin');
const webhookRoutes = require('./routes/webhooks');

const app = express();

// middlewares
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// connect db
connectDB(process.env.MONGO_URI);

// routes
app.use('/api/auth', authRoutes);
app.use('/api/waste', wasteRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);

// webhooks (stripe requires raw body; route handles it internally)
app.use('/webhooks', webhookRoutes);

// default route
app.get('/', (req, res) => {
  res.send('Econex API is running successfully ');
});

// error handler (last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Econex backend listening on port ${PORT}`);
});
