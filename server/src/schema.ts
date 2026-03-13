import { mysqlTable, serial, varchar, text, decimal, timestamp, int, json, boolean } from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  role: varchar('role', { length: 50 }).default('customer'), // customer | admin | vendor
  phone: varchar('phone', { length: 20 }),
  address: text('address'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = mysqlTable('products', {
  id: int('id').autoincrement().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  category: varchar('category', { length: 100 }),
  imageUrl: text('image_url'),
  stock: int('stock').default(0),
  vendorId: int('vendor_id'), // Links to the newly created vendors table
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = mysqlTable('orders', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull(),
  status: varchar('status', { length: 50 }).default('pending'),   // pending | paid | shipped | delivered | cancelled
  paymentMethod: varchar('payment_method', { length: 50 }),        // mpesa | stripe | cod
  paymentRef: varchar('payment_ref', { length: 255 }),
  shippingName: varchar('shipping_name', { length: 255 }),
  shippingPhone: varchar('shipping_phone', { length: 20 }),
  shippingAddress: text('shipping_address'),
  shippingCity: varchar('shipping_city', { length: 100 }),
  total: decimal('total', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orderItems = mysqlTable('order_items', {
  id: int('id').autoincrement().primaryKey(),
  orderId: int('order_id').notNull(),
  productId: int('product_id').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  quantity: int('quantity').notNull(),
  imageUrl: text('image_url'),
});

// === MODULE 10: VENDOR ECOSYSTEM EXPANSION ===

export const vendors = mysqlTable('vendors', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull().unique(), // Links back to the base user table
  storeName: varchar('store_name', { length: 255 }).notNull(),
  storeDescription: text('store_description'),
  storeLogoUrl: text('store_logo_url'),
  commissionRate: decimal('commission_rate', { precision: 5, scale: 2 }).default('0.10'), // Standard 10% take-rate
  isActive: boolean('is_active').default(true),
  bankDetails: json('bank_details'), // Storing structured payout info like IBAN/M-Pesa Till
  createdAt: timestamp('created_at').defaultNow(),
});

export const vendorPayouts = mysqlTable('vendor_payouts', {
  id: int('id').autoincrement().primaryKey(),
  vendorId: int('vendor_id').notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('pending'),   // pending | processed | failed
  payoutReference: varchar('payout_reference', { length: 255 }),
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// === MODULE 9: MARKETING ENGINE (COUPONS) ===

export const coupons = mysqlTable('coupons', {
  id: int('id').autoincrement().primaryKey(),
  code: varchar('code', { length: 50 }).notNull().unique(), // e.g., "CYBER20"
  discountType: varchar('discount_type', { length: 20 }).notNull(), // "percentage" | "fixed"
  discountValue: decimal('discount_value', { precision: 10, scale: 2 }).notNull(),
  minOrderValue: decimal('min_order_value', { precision: 10, scale: 2 }).default('0.00'),
  usageLimit: int('usage_limit').default(100),
  usedCount: int('used_count').default(0),
  validFrom: timestamp('valid_from').defaultNow(),
  validUntil: timestamp('valid_until'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// === MODULE 8: SOCIAL & TRUST (REVIEWS) ===

export const reviews = mysqlTable('reviews', {
  id: int('id').autoincrement().primaryKey(),
  productId: int('product_id').notNull(),
  userId: int('user_id').notNull(),
  rating: int('rating').notNull(), // 1-5 stars
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow(),
});

// === MODULE 9: COMMUNICATION & SUPPORT ===

export const notifications = mysqlTable('notifications', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  type: varchar('type', { length: 50 }).default('info'), // info | success | warning | error
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const supportTickets = mysqlTable('support_tickets', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id').notNull(),
  subject: varchar('subject', { length: 255 }).notNull(),
  message: text('message').notNull(),
  status: varchar('status', { length: 50 }).default('open'), // open | in_progress | resolved | closed
  priority: varchar('priority', { length: 20 }).default('medium'), // low | medium | high | urgent
  createdAt: timestamp('created_at').defaultNow(),
});

// === MODULE 10: CONTENT & CMS ===

export const banners = mysqlTable('banners', {
  id: int('id').autoincrement().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  imageUrl: text('image_url').notNull(),
  link: varchar('link', { length: 255 }), // Redirect URL
  isActive: boolean('is_active').default(true),
  order: int('order').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const blogs = mysqlTable('blogs', {
  id: int('id').autoincrement().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  content: text('content').notNull(),
  author: varchar('author', { length: 100 }).notNull(),
  excerpt: text('excerpt'),
  imageUrl: text('image_url'),
  isPublished: boolean('is_published').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});
