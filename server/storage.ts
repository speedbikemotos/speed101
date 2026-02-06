
import { db } from "./db";
import {
  sales,
  users,
  type Sale,
  type InsertSale,
  type SaleResponse,
  type User,
  type InsertUser,
  type Notification,
  type InsertNotification
} from "@shared/schema";
import { eq, desc, asc } from "drizzle-orm";
import { notifications } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getSales(): Promise<SaleResponse[]>;
  getSale(id: number): Promise<SaleResponse | undefined>;
  createSale(sale: InsertSale): Promise<SaleResponse>;
  updateSale(id: number, updates: Partial<InsertSale>): Promise<SaleResponse>;
  deleteSale(id: number): Promise<void>;
  bulkCreateSales(salesData: InsertSale[]): Promise<SaleResponse[]>;
  getNotifications(): Promise<Notification[]>;
  createNotification(notif: InsertNotification): Promise<Notification>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getSales(): Promise<SaleResponse[]> {
    return await db
      .select()
      .from(sales)
      .orderBy(asc(sales.invoiceNumber));
  }

  async getSale(id: number): Promise<SaleResponse | undefined> {
    const [sale] = await db.select().from(sales).where(eq(sales.id, id));
    return sale;
  }

  async getSaleByInvoiceNumber(invoiceNumber: string): Promise<SaleResponse | undefined> {
    const [sale] = await db.select().from(sales).where(eq(sales.invoiceNumber, invoiceNumber));
    return sale;
  }

  async createSale(sale: InsertSale): Promise<SaleResponse> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    return newSale;
  }

  async updateSale(id: number, updates: Partial<InsertSale>): Promise<SaleResponse> {
    const [updatedSale] = await db
      .update(sales)
      .set(updates)
      .where(eq(sales.id, id))
      .returning();
    return updatedSale;
  }

  async deleteSale(id: number): Promise<void> {
    await db.delete(sales).where(eq(sales.id, id));
  }

  async bulkCreateSales(salesData: InsertSale[]): Promise<SaleResponse[]> {
    if (salesData.length === 0) return [];
    return await db.insert(sales).values(salesData).returning();
  }

  async getNotifications(): Promise<Notification[]> {
    return await db.select().from(notifications).orderBy(desc(notifications.timestamp)).limit(20);
  }

  async createNotification(notif: InsertNotification): Promise<Notification> {
    const [newNotif] = await db.insert(notifications).values(notif).returning();
    return newNotif;
  }

  async markNotificationsAsRead(): Promise<void> {
    // Update all unread notifications to read
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.isRead, false));
  }

  async clearNotifications(): Promise<void> {
    await db.delete(notifications);
  }
}

export const storage = new DatabaseStorage();
