
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

// Helper to define the month keys for the payment schedule
// July 2025 to Jan 2028
export const PAYMENT_MONTHS = [
  "juillet_2025", "aout_2025", "septembre_2025", "octobre_2025", "novembre_2025", "decembre_2025",
  "janvier_2026", "fevrier_2026", "mars_2026", "avril_2026", "mai_2026", "juin_2026",
  "juillet_2026", "aout_2026", "septembre_2026", "octobre_2026", "novembre_2026", "decembre_2026",
  "janvier_2027", "fevrier_2027", "mars_2027", "avril_2027", "mai_2027", "juin_2027",
  "juillet_2027", "aout_2027", "septembre_2027", "octobre_2027", "novembre_2027", "decembre_2027",
  "janvier_2028"
] as const;

export const CARTE_GRISE_STATUS = [
  "A Déposer",  // Red
  "Récupérée",  // Green
  "Impôt",      // Orange
  "En cours",   // Purple
  "Prête",      // Blue
  "None",       // Light grey / no status
] as const;

// Structure for a single month's payment data
const PaymentDataSchema = z.object({
  amount: z.number().default(0),
  isPaid: z.boolean().default(false)
});

export type PaymentData = z.infer<typeof PaymentDataSchema>;

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  role: text("role").notNull(), // 'manager' or 'staff'
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const sales = sqliteTable("sales", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  invoiceNumber: text("invoice_number").notNull(),
  date: text("date").notNull(), // Keeping as text to match CSV 'DD/MM/YYYY' format flexibility, or could parse to date
  designation: text("designation").notNull(),
  clientType: text("client_type").notNull(), // B2B / B2C / Convention
  clientName: text("client_name").notNull(),
  conventionName: text("convention_name"), // e.g., "convention steg" or other convention names
  chassisNumber: text("chassis_number"),
  registrationNumber: text("registration_number"),
  grayCardStatus: text("gray_card_status").default("En cours"), // one of CARTE_GRISE_STATUS
  
  // Financials
  totalToPay: integer("total_to_pay").default(0), // Using integer for cents or whole numbers? CSV has commas. Numeric is safer.
  advance: integer("advance").default(0),
  
  // Payments: Stored as JSONB
  // Structure: { "juillet_2025": { amount: 100, isPaid: false }, ... }
  payments: text("payments", { mode: "json" }).$type<Record<string, PaymentData>>().default({}),
  paymentDay: integer("payment_day").default(1),

  createdAt: integer("created_at", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`,
  ),
});

export const insertSaleSchema = createInsertSchema(sales).omit({ 
  id: true, 
  createdAt: true 
});

export type Sale = typeof sales.$inferSelect;
export type InsertSale = z.infer<typeof insertSaleSchema>;

export const notifications = sqliteTable("notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id),
  action: text("action").notNull(), // 'CREATE', 'UPDATE', 'DELETE'
  target: text("target").notNull(), // e.g. "Facture 25/000001"
  details: text("details"),
  timestamp: integer("timestamp", { mode: "timestamp_ms" }).default(
    sql`(unixepoch() * 1000)`,
  ),
});

export const userNotifications = sqliteTable("user_notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id),
  notificationId: integer("notification_id").notNull().references(() => notifications.id),
  isRead: integer("is_read", { mode: "boolean" }).default(false),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({ 
  id: true, 
  timestamp: true 
});

export type Notification = typeof notifications.$inferSelect & { isRead?: boolean };
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type UserNotification = typeof userNotifications.$inferSelect;

// Derived Types for API
export type SaleResponse = Sale;
