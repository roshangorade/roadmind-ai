import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, jsonb } from 'drizzle-orm/pg-core';

// Define the 'users' table.
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  passwordHash: text('password_hash'),
  name: text('name'),
  firstName: text('first_name'),
  lastName: text('last_name'),
  username: text('username'),
  phone: text('phone'),
  city: text('city'),
  state: text('state'),
  country: text('country').default('India'),
  bio: text('bio'),
  avatar: text('avatar'),
  profileImage: text('profile_image'),
  role: text('role').default('USER'), // 'USER' | 'ADMIN' | 'SUPPORT' | 'OPERATIONS' | 'CONTENT_MANAGER' | 'FINANCE' | 'ANALYST'
  status: text('status').default('ACTIVE'), // 'ACTIVE' | 'SUSPENDED' | 'DELETED'
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Define the 'itineraries' table.
export const itineraries = pgTable('itineraries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  origin: text('origin').default('Mumbai'),
  destination: text('destination').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  durationDays: integer('duration_days').default(3),
  travelersCount: integer('travelers_count').default(2),
  budgetTier: text('budget_tier').default('moderate'),
  totalEstimatedCostINR: integer('total_estimated_cost_inr').notNull(),
  currency: text('currency').default('INR'),
  status: text('status').default('PLANNED'), // 'DRAFT' | 'PLANNED' | 'COMPLETED' | 'CANCELLED'
  notes: text('notes'),
  data: jsonb('data').notNull(), // Store the verified itinerary structure & metadata
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Define the 'bookings' table.
export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  bookingCode: text('booking_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  itineraryId: integer('itinerary_id').references(() => itineraries.id, { onDelete: 'set null' }),
  userEmail: text('user_email').notNull(),
  userName: text('user_name'),
  bookingType: text('booking_type').default('HOTEL'), // 'HOTEL' | 'FLIGHT' | 'ACTIVITY' | 'PACKAGE'
  itemType: text('item_type').default('hotel'), // backwards compatible
  itemId: text('item_id'),
  itemName: text('item_name').notNull(),
  destination: text('destination').notNull(),
  provider: text('provider').default('INTERNAL_FOUNDATION'), // Provider identifier for future gateway integrations
  providerReference: text('provider_reference'),
  checkIn: text('check_in'),
  checkOut: text('check_out'),
  roomsCount: integer('rooms_count').default(1),
  roomType: text('room_type').default('Standard Deluxe Room'),
  guestsCount: integer('guests_count').default(1),
  totalAmountINR: integer('total_amount_inr').notNull(),
  currency: text('currency').default('INR'),
  status: text('status').default('PENDING'), // 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FAILED'
  paymentStatus: text('payment_status').default('UNPAID'), // 'UNPAID' | 'PENDING' | 'PAID' | 'REFUNDED'
  paymentMethod: text('payment_method'),
  specialRequests: text('special_requests'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Define the 'passengers' table.
export const passengers = pgTable('passengers', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id')
    .references(() => bookings.id, { onDelete: 'cascade' }),
  itineraryId: integer('itinerary_id')
    .references(() => itineraries.id, { onDelete: 'cascade' }),
  firstName: text('first_name'),
  lastName: text('last_name'),
  fullName: text('full_name').notNull(),
  email: text('email'),
  phone: text('phone'),
  age: integer('age'),
  gender: text('gender'),
  idType: text('id_type').default('Government ID / Aadhaar / Passport'),
  idNumber: text('id_number'),
  isPrimary: text('is_primary').default('true'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Define the 'payments' table.
export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id')
    .references(() => bookings.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  transactionId: text('transaction_id').notNull().unique(),
  amountINR: integer('amount_inr').notNull(),
  amountPaise: integer('amount_paise'),
  currency: text('currency').default('INR'),
  provider: text('provider').default('RAZORPAY'), // 'RAZORPAY' | 'TEST_SANDBOX'
  providerOrderId: text('provider_order_id'),
  providerPaymentId: text('provider_payment_id'),
  providerRefundId: text('provider_refund_id'),
  status: text('status').default('CREATED'), // 'CREATED' | 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'REFUND_PENDING' | 'REFUNDED'
  failureReason: text('failure_reason'),
  failureCode: text('failure_code'),
  signatureVerified: text('signature_verified').default('false'),
  metadata: jsonb('metadata'),
  paidAt: timestamp('paid_at'),
  refundedAt: timestamp('refunded_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Define the 'payment_webhook_events' table for Idempotency & Audit.
export const paymentWebhookEvents = pgTable('payment_webhook_events', {
  id: serial('id').primaryKey(),
  provider: text('provider').notNull(),
  providerEventId: text('provider_event_id').notNull().unique(),
  eventType: text('event_type').notNull(),
  paymentId: integer('payment_id').references(() => payments.id, { onDelete: 'set null' }),
  bookingId: integer('booking_id').references(() => bookings.id, { onDelete: 'set null' }),
  processingStatus: text('processing_status').default('RECEIVED'), // 'RECEIVED' | 'PROCESSED' | 'FAILED' | 'DUPLICATE'
  payload: jsonb('payload'),
  errorMessage: text('error_message'),
  receivedAt: timestamp('received_at').defaultNow(),
  processedAt: timestamp('processed_at'),
});

// Define the 'coupons' table for server-side discount validation.
export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  discountType: text('discount_type').default('PERCENTAGE'), // 'PERCENTAGE' | 'FIXED'
  discountValue: integer('discount_value').notNull(), // Percentage value (e.g. 10) or Flat INR amount (e.g. 500)
  minBookingAmountINR: integer('min_booking_amount_inr').default(0),
  maxDiscountINR: integer('max_discount_inr'),
  applicableType: text('applicable_type').default('ALL'), // 'ALL' | 'HOTEL' | 'FLIGHT' | 'PACKAGE'
  usageLimit: integer('usage_limit').default(1000),
  usedCount: integer('used_count').default(0),
  isActive: text('is_active').default('true'),
  description: text('description'),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'payment_audit_logs' table for security & audit trails.
export const paymentAuditLogs = pgTable('payment_audit_logs', {
  id: serial('id').primaryKey(),
  paymentId: integer('payment_id').references(() => payments.id, { onDelete: 'set null' }),
  bookingId: integer('booking_id').references(() => bookings.id, { onDelete: 'set null' }),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(), // 'ORDER_CREATED' | 'VERIFICATION_ATTEMPTED' | 'PAYMENT_SUCCESS' | 'PAYMENT_FAILED' | 'WEBHOOK_RECEIVED' | 'WEBHOOK_PROCESSED' | 'REFUND_REQUESTED' | 'REFUND_PROCESSED'
  fromStatus: text('from_status'),
  toStatus: text('to_status'),
  details: jsonb('details'),
  performedBy: text('performed_by'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'favorites' table.
export const favorites = pgTable('favorites', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  userEmail: text('user_email').notNull(),
  itemType: text('item_type').notNull(), // 'destination' | 'hotel' | 'restaurant' | 'trip'
  itemId: text('item_id').notNull(),
  itemName: text('item_name').notNull(),
  itemData: jsonb('item_data').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the 'support_tickets' table.
export const supportTickets = pgTable('support_tickets', {
  id: serial('id').primaryKey(),
  ticketCode: text('ticket_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  userEmail: text('user_email').notNull(),
  userName: text('user_name'),
  bookingId: integer('booking_id').references(() => bookings.id, { onDelete: 'set null' }),
  paymentId: integer('payment_id').references(() => payments.id, { onDelete: 'set null' }),
  category: text('category').notNull(), // 'BOOKING' | 'PAYMENT' | 'REFUND' | 'ITINERARY' | 'ACCOUNT' | 'TECHNICAL' | 'GENERAL'
  priority: text('priority').default('MEDIUM'), // 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  subject: text('subject'),
  message: text('message').notNull(),
  rating: integer('rating'),
  status: text('status').default('OPEN'), // 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_USER' | 'RESOLVED' | 'CLOSED'
  assignedTo: integer('assigned_to').references(() => users.id, { onDelete: 'set null' }),
  assignedToEmail: text('assigned_to_email'),
  adminNotes: text('admin_notes'),
  internalNotes: jsonb('internal_notes'), // array of { id, authorEmail, authorName, content, createdAt }
  resolvedAt: timestamp('resolved_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Define the 'audit_logs' table for operational audit trail.
export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorUserId: integer('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(), // 'USER_ROLE_CHANGED' | 'USER_STATUS_CHANGED' | 'BOOKING_CANCELLED' | 'PAYMENT_RECONCILED' | 'REFUND_INITIATED' | 'REFUND_COMPLETED' | 'TICKET_ASSIGNED' | 'TICKET_STATUS_CHANGED' | 'TICKET_NOTE_ADDED' | 'CONTENT_CREATED' | 'CONTENT_UPDATED' | 'CONTENT_ARCHIVED' | 'ALERT_CREATED' | 'ALERT_RESOLVED' | 'SETTING_CHANGED'
  entityType: text('entity_type').notNull(), // 'USER' | 'BOOKING' | 'PAYMENT' | 'REFUND' | 'SUPPORT_TICKET' | 'DESTINATION' | 'HOTEL' | 'RESTAURANT' | 'EVENT' | 'ALERT' | 'SYSTEM'
  entityId: text('entity_id').notNull(),
  previousValue: jsonb('previous_value'),
  newValue: jsonb('new_value'),
  metadata: jsonb('metadata'),
  ipAddress: text('ip_address'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the persistent 'admin_destinations' table.
export const adminDestinations = pgTable('admin_destinations', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  state: text('state').notNull(),
  region: text('region').notNull(),
  tagline: text('tagline'),
  rating: text('rating').default('4.8'),
  reviewCount: integer('review_count').default(100),
  heroImage: text('hero_image'),
  avgDailyCostINR: integer('avg_daily_cost_inr').default(4000),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the persistent 'admin_hotels' table.
export const adminHotels = pgTable('admin_hotels', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  destination: text('destination').notNull(),
  type: text('type').default('Boutique Hotel'),
  rating: text('rating').default('4.7'),
  pricePerNightINR: integer('price_per_night_inr').default(4500),
  image: text('image'),
  locationDesc: text('location_desc'),
  amenities: jsonb('amenities'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the persistent 'admin_restaurants' table.
export const adminRestaurants = pgTable('admin_restaurants', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  destination: text('destination').notNull(),
  type: text('type').default('Traditional'),
  rating: text('rating').default('4.6'),
  avgMealCostForTwoINR: integer('avg_meal_cost_for_two_inr').default(1200),
  image: text('image'),
  address: text('address'),
  mustTryDishes: jsonb('must_try_dishes'),
  data: jsonb('data'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the persistent 'admin_events' table.
export const adminEvents = pgTable('admin_events', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  location: text('location').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  status: text('status').default('Active'),
  source: text('source').default('Public Tourism Gazette'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define the persistent 'admin_alerts' table.
export const adminAlerts = pgTable('admin_alerts', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  type: text('type').notNull(),
  severity: text('severity').notNull(),
  location: text('location').notNull(),
  date: text('date').notNull(),
  status: text('status').default('Active'),
  summary: text('summary').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  itineraries: many(itineraries),
  bookings: many(bookings),
  favorites: many(favorites),
  supportTickets: many(supportTickets),
}));

export const itinerariesRelations = relations(itineraries, ({ one, many }) => ({
  author: one(users, {
    fields: [itineraries.userId],
    references: [users.id],
  }),
  passengers: many(passengers),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  itinerary: one(itineraries, {
    fields: [bookings.itineraryId],
    references: [itineraries.id],
  }),
  passengers: many(passengers),
  payments: many(payments),
}));

export const passengersRelations = relations(passengers, ({ one }) => ({
  booking: one(bookings, {
    fields: [passengers.bookingId],
    references: [bookings.id],
  }),
  itinerary: one(itineraries, {
    fields: [passengers.itineraryId],
    references: [itineraries.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  booking: one(bookings, {
    fields: [payments.bookingId],
    references: [bookings.id],
  }),
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
  auditLogs: many(paymentAuditLogs),
  webhookEvents: many(paymentWebhookEvents),
}));

export const paymentWebhookEventsRelations = relations(paymentWebhookEvents, ({ one }) => ({
  payment: one(payments, {
    fields: [paymentWebhookEvents.paymentId],
    references: [payments.id],
  }),
  booking: one(bookings, {
    fields: [paymentWebhookEvents.bookingId],
    references: [bookings.id],
  }),
}));

export const paymentAuditLogsRelations = relations(paymentAuditLogs, ({ one }) => ({
  payment: one(payments, {
    fields: [paymentAuditLogs.paymentId],
    references: [payments.id],
  }),
  booking: one(bookings, {
    fields: [paymentAuditLogs.bookingId],
    references: [bookings.id],
  }),
  user: one(users, {
    fields: [paymentAuditLogs.userId],
    references: [users.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  user: one(users, {
    fields: [supportTickets.userId],
    references: [users.id],
  }),
}));
