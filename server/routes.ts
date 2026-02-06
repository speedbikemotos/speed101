
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { PAYMENT_MONTHS } from "@shared/schema";
import { setupAuth } from "./auth";
import { importCSVFromBuffer } from "./csv-import";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);
  
  // Middleware to protect routes
  const isAuthenticated = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: "Non autorisé" });
  };

  app.get(api.sales.list.path, isAuthenticated, async (req, res) => {
    const sales = await storage.getSales();
    res.json(sales);
  });

  app.get("/api/sales/:id", isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const sale = await storage.getSale(id);
    if (!sale) return res.status(404).json({ message: "Sale not found" });
    res.json(sale);
  });

  app.get("/api/notifications", isAuthenticated, async (req, res) => {
    const notifications = await storage.getNotifications((req.user as any).id);
    res.json(notifications);
  });

  app.post("/api/notifications/mark-read", isAuthenticated, async (req, res) => {
    await storage.markNotificationsAsRead((req.user as any).id);
    res.json({ success: true });
  });

  app.delete("/api/notifications", isAuthenticated, async (req, res) => {
    await storage.clearNotifications((req.user as any).id);
    res.status(204).send();
  });

  app.post(api.sales.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.sales.create.input.parse(req.body);
      const sale = await storage.createSale(input);
      
      // Log notification
      await storage.createNotification({
        userId: (req.user as any).id,
        action: "CRÉATION",
        target: `Facture ${sale.invoiceNumber}`,
        details: `Client: ${sale.clientName}`
      });

      res.status(201).json(sale);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.sales.update.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

    try {
      const input = api.sales.update.input.parse(req.body);
      const sale = await storage.updateSale(id, input);
      
      // Log notification
      await storage.createNotification({
        userId: (req.user as any).id,
        action: "MODIFICATION",
        target: `Facture ${sale.invoiceNumber}`,
        details: `Client: ${sale.clientName}`
      });

      res.json(sale);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      // Handle generic errors (like not found from storage)
      res.status(500).json({ message: "Failed to update sale" });
    }
  });

  app.delete(api.sales.delete.path, isAuthenticated, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const sale = await storage.getSale(id);
    if (sale) {
      await storage.deleteSale(id);
      
      // Log notification
      await storage.createNotification({
        userId: (req.user as any).id,
        action: "SUPPRESSION",
        target: `Facture ${sale.invoiceNumber}`,
        details: `Client: ${sale.clientName}`
      });
    }

    res.status(204).send();
  });

  app.post(api.sales.bulkCreate.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.sales.bulkCreate.input.parse(req.body);
      const sales = await storage.bulkCreateSales(input);
      res.status(201).json(sales);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // CSV Import endpoint
  app.post("/api/sales/import-csv", isAuthenticated, async (req, res) => {
    try {
      if (!req.body || !req.body.csv) {
        return res.status(400).json({ message: "CSV data is required" });
      }

      // Handle base64 encoded CSV or direct text
      let csvBuffer: Buffer;
      if (typeof req.body.csv === "string") {
        // Try to decode as base64 first, if that fails, use as plain text
        try {
          csvBuffer = Buffer.from(req.body.csv, "base64");
        } catch {
          csvBuffer = Buffer.from(req.body.csv, "utf-8");
        }
      } else {
        return res.status(400).json({ message: "Invalid CSV format" });
      }

      const result = await importCSVFromBuffer(csvBuffer, {
        skipDuplicates: req.body.skipDuplicates !== false,
      });

      // Log notification
      await storage.createNotification({
        userId: (req.user as any).id,
        action: "IMPORT CSV",
        target: "Import de données",
        details: `${result.added} nouveaux enregistrements ajoutés, ${result.skipped} doublons ignorés`,
      });

      res.status(200).json(result);
    } catch (err: any) {
      console.error("CSV import error:", err);
      res.status(400).json({
        message: err.message || "Failed to import CSV",
      });
    }
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  // Seed users if they don't exist
  const karim = await storage.getUserByUsername("Karim");
  if (!karim) {
    console.log("Seeding user: Karim");
    await storage.createUser({
      username: "Karim",
      role: "manager"
    });
  }

  const yassin = await storage.getUserByUsername("Yassin");
  if (!yassin) {
    console.log("Seeding user: Yassin");
    await storage.createUser({
      username: "Yassin",
      role: "staff"
    });
  }

  // Seed sales if none exist
  const existingSales = await storage.getSales();
  if (existingSales.length === 0) {
    console.log("Seeding database with initial sales data...");
    
    const samplePaymentSchedule: Record<string, { amount: number, isPaid: boolean }> = {};
    
    // Simulate some payments
    PAYMENT_MONTHS.forEach((month, index) => {
      // First 3 months paid
      if (index < 3) {
        samplePaymentSchedule[month] = { amount: 500, isPaid: true };
      } else {
        samplePaymentSchedule[month] = { amount: 500, isPaid: false };
      }
    });

    await storage.createSale({
      invoiceNumber: "25/000001",
      date: "16/06/2025",
      designation: "PISTA VCX NOIRE NOIRE",
      clientType: "B2C",
      clientName: "Mr ZIED BOUAFIA",
      chassisNumber: "LCS4BGN60S1E00784",
      registrationNumber: "72925 DN",
      grayCardStatus: "Récupérée",
      totalToPay: 7000,
      advance: 2000,
      payments: samplePaymentSchedule
    });

    await storage.createSale({
      invoiceNumber: "25/000002",
      date: "17/06/2025",
      designation: "GHOST V7 124CC BLEUE JAUNE",
      clientType: "B2C",
      clientName: "Mr MED MAROUEN EL HAJRI",
      chassisNumber: "LEHTCJ015RRM00155",
      registrationNumber: "58968 DN",
      grayCardStatus: "A Déposer",
      totalToPay: 8500,
      advance: 1500,
      payments: {} // No payments set up yet
    });
  }
}
