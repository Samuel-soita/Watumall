import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

import authRoutes from './routes/auth';
import productRoutes from './routes/product';
import orderRoutes from './routes/orders';
import adminRoutes from './routes/admin';
import vendorRoutes from './routes/vendor';
import marketingRoutes from './routes/marketing';
import reviewRoutes from './routes/reviews';
import notificationRoutes from './routes/notifications';
import supportRoutes from './routes/support';
import cmsRoutes from './routes/cms';
import analyticsRoutes from './routes/analytics';

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/health', (req, res) => {

  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
