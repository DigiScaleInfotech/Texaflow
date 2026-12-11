import { Express, Request, Response } from "express";
import { Router } from "express";
import authRoutes from "./auth.route";
import customerRoutes from "./customer.route";
import vendorApplicationRoutes from "./vendor-application.route";
import vendorRoutes from "./vendor.route";
import organizationRoutes from "./organization.route";
import subscriptionRoutes from "./subscription.route";
import notificationRoutes from "./notification.route";
import userRoutes from "./user.route";
import { protectedRoute, adminRoute, indexedRoute } from "../middleware";
import { getRepository, getSchemaSyncReport } from "../config/database";
import { Organization } from "../entities/organization.entity";
import { User } from "../entities/user.entity";
import orderRoutes from "./order.route";
import inventoryRoutes from "./inventory.route";
import billRoutes from "./bill.routes";
import employeeRoutes from "./employee.route";
import salaryRoutes from "./salary.route";
import attendanceRoutes from "./attendance.route";
import dashboardRoutes from "./dashboard.route";
import categoryRoutes from "./category.route";
import locationRoutes from "./location.route";
import shippingRoutes from "./shipping.route";
import MideaRoute from "./media.routes";
import vendorMessageRoutes from "./vendor-message.route"; // Import the vendor message routes
// Add to your routes/index.ts or app.ts
import invoiceSettingsRoutes from "./invoice-settings.route";
import challanRoutes from "./challan.route";
import ledgerRoutes from "./ledger.route";
import expenseRoutes from "./expense.route";
import { MailService } from "../services/mail.service";
import { createRateLimiter } from "../middleware/rate-limit.middleware";
import { reportServerError } from "../utils/error-reporter";
import { AdminController } from "../controllers/admin.controller";

const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many inquiries submitted. Please try again shortly.",
});

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export const setupRoutes = (app: Express) => {
  // Public routes
  app.get("/", (req: Request, res: Response) => {
    res.send("API is running...");
  });
  
  app.get("/api/health/ping", (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get("/api/health", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    res.json({
      status: "OK",
      timestamp: new Date(),
      uptimeSeconds: Math.round(process.uptime()),
      version: "2026-12-10-schema-v2",
      schema: getSchemaSyncReport(),
    });
  });

  app.post("/api/contact", contactRateLimiter, async (req: Request, res: Response) => {
    try {
      const {
        name = "",
        businessName = "",
        phone = "",
        email = "",
        businessType = "",
        message = "",
      } = req.body || {};

      if (!String(name).trim() || !String(phone).trim()) {
        res.status(400).json({
          success: false,
          message: "Name and phone number are required.",
        });
        return;
      }

      const targetEmail =
        process.env.CONTACT_EMAIL || "texaflowtextile.in@gmail.com";

      const cleanName = String(name).trim();
      const cleanBusiness = String(businessName || "-").trim();
      const cleanPhone = String(phone).trim();
      const cleanEmail = String(email || "-").trim();
      const cleanType = String(businessType || "-").trim();
      const cleanMessage = String(message || "Requested a live demo").trim();
      const submittedAt = new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      });

      const plainText = [
        "New TexaFlow Contact / Demo Inquiry",
        "----------------------------------------",
        `Name: ${cleanName}`,
        `Firm / Business: ${cleanBusiness}`,
        `Phone / WhatsApp: ${cleanPhone}`,
        `Email: ${cleanEmail}`,
        `Business Type: ${cleanType}`,
        `Submitted At: ${submittedAt}`,
        "",
        "Message:",
        cleanMessage,
      ].join("\n");

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
          <div style="background: #2563eb; color: #ffffff; padding: 18px 24px;">
            <h2 style="margin: 0; font-size: 18px;">New TexaFlow Demo / Contact Inquiry</h2>
          </div>
          <div style="padding: 20px 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
            <p><strong>Name:</strong> ${escapeHtml(cleanName)}</p>
            <p><strong>Firm / Business:</strong> ${escapeHtml(cleanBusiness)}</p>
            <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(cleanPhone)}</p>
            <p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p>
            <p><strong>Business Type:</strong> ${escapeHtml(cleanType)}</p>
            <p><strong>Submitted At:</strong> ${escapeHtml(submittedAt)}</p>
            <p><strong>Message:</strong><br/>${escapeHtml(cleanMessage).replace(/\n/g, "<br/>")}</p>
          </div>
        </div>
      `;

      const mailSent = await MailService.sendMail({
        to: targetEmail,
        subject: `New TexaFlow Inquiry from ${cleanName}`,
        text: plainText,
        html,
        replyTo: cleanEmail !== "-" ? cleanEmail : undefined,
      });

      if (process.env.WHATSAPP_WEBHOOK_URL) {
        try {
          await fetch(process.env.WHATSAPP_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              businessName,
              phone,
              email,
              businessType,
              message,
            }),
          });
        } catch (hookErr) {
          console.error("Optional WhatsApp webhook error:", hookErr);
        }
      }

      if (!mailSent) {
        res.status(500).json({
          success: false,
          message: "Could not send inquiry email right now. Please call or WhatsApp +91 99789 87181.",
        });
        return;
      }

      res.json({
        success: true,
        message: "Inquiry submitted successfully.",
      });
    } catch (error) {
      console.error("Contact submission error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to submit inquiry.",
      });
    }
  });
  
  // Auth routes (no authentication middleware applied here)
  app.use("/api/auth", authRoutes);

  // User routes
  app.use("/api/users", userRoutes);
  
  // Organization routes
  app.use("/api/organizations", organizationRoutes);
  
  // Invoice settings routes
  app.use("/api/invoice-settings", invoiceSettingsRoutes);

  // Challan routes
  app.use("/api/challans", challanRoutes);

  // Ledger routes
  app.use("/api/ledger", ledgerRoutes);

  // Expense routes
  app.use("/api/expenses", expenseRoutes);
  
  // Subscription routes
  app.use("/api/subscription", subscriptionRoutes);

  // Media routes
  app.use("/api/media", MideaRoute);

  // Vendor message routes
  app.use("/api/vendor-messages", vendorMessageRoutes);

  // Vendor routes
  app.use("/api/vendors", vendorRoutes);

  // Fix the vendor applications route - make sure it's mounted at the correct path
  // IMPORTANT: This must come before any other routes that use /vendors/:id pattern
  app.use("/api/vendor-applications", vendorApplicationRoutes);

  // Customer routes
  app.use("/api/customers", customerRoutes);

  // Notification routes
  app.use("/api/notifications", notificationRoutes);

  app.use("/api/orders", orderRoutes);

  app.use("/api/inventory", inventoryRoutes);

  app.use("/api/bills", billRoutes);

  // Employee management routes
  app.use("/api/employees", employeeRoutes);
  app.use("/api/salary", salaryRoutes);
  app.use("/api/attendance", attendanceRoutes);

  // Dashboard routes
  app.use("/api/dashboard", dashboardRoutes);

  // Add this line to register category routes
  app.use("/api/categories", categoryRoutes);

  // Register location routes
  app.use("/api/location", locationRoutes);

  // Register shipping routes
  app.use("/api/shipping", shippingRoutes);

  // Protected routes (with authentication)
  protectedRoute(
    app,
    "/api/user/profile",
    "get",
    (req: Request, res: Response) => {
      res.json({ message: "Protected profile endpoint" });
    }
  );

  // Admin-only search routes (prevent cross-tenant enumeration)
  adminRoute(
    app,
    "/api/search/organizations",
    "get",
    async (req: Request, res: Response) => {
      try {
        const searchTerm = String(req.query.query || "").trim();
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;

        const orgRepository = getRepository(Organization);
        const qb = orgRepository.createQueryBuilder("org");
        if (searchTerm) {
          qb.where(
            "org.name ILIKE :query OR org.businessName ILIKE :query OR org.email ILIKE :query",
            { query: `%${searchTerm}%` }
          );
        }

        const [results, total] = await qb
          .orderBy("org.name", "ASC")
          .skip(skip)
          .take(limit)
          .getManyAndCount();

        const sanitizedResults = results.map(({ password, ...rest }) => rest);

        res.json({
          results: sanitizedResults,
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        });
      } catch (error) {
        console.error("Search error:", error);
        res.status(500).json({ message: "Error performing search" });
      }
    }
  );

  adminRoute(
    app,
    "/api/search/users",
    "get",
    async (req: Request, res: Response) => {
      try {
        const searchTerm = String(req.query.query || "").trim();
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;

        const userRepository = getRepository(User);
        const qb = userRepository.createQueryBuilder("user");
        if (searchTerm) {
          qb.where(
            "user.firstName ILIKE :query OR user.lastName ILIKE :query OR user.email ILIKE :query",
            { query: `%${searchTerm}%` }
          );
        }

        const [results, total] = await qb
          .orderBy("user.firstName", "ASC")
          .skip(skip)
          .take(limit)
          .getManyAndCount();

        const sanitizedResults = results.map(({ password, ...sanitized }) => sanitized);

        res.json({
          results: sanitizedResults,
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        });
      } catch (error) {
        console.error("Search error:", error);
        res.status(500).json({ message: "Error performing search" });
      }
    }
  );

  // Admin-only routes
  adminRoute(app, "/api/admin/users", "get", (req: Request, res: Response) => {
    res.json({ message: "Admin-only users endpoint" });
  });
  adminRoute(app, "/api/admin/backup-export", "get", AdminController.exportBackup);

  app.use((err: any, req: Request, res: Response, next: any) => {
    const allowedOrigins = process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
      : ["http://localhost:3000"];
    const requestOrigin = req.headers.origin;
    if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
      res.header("Access-Control-Allow-Origin", requestOrigin);
    } else if (allowedOrigins.length > 0) {
      res.header("Access-Control-Allow-Origin", allowedOrigins[0]);
    }
    res.header("Access-Control-Allow-Credentials", "true");

    const status = Number(err?.status) || 500;
    if (status >= 500) {
      void reportServerError("express_error_handler", err, {
        method: req.method,
        path: req.originalUrl,
        status,
      });
    }

    if (res.headersSent) {
      return next(err);
    }

    const clientMessage =
      process.env.NODE_ENV === "production" && status >= 500
        ? "Internal Server Error"
        : err?.message || "Internal Server Error";

    res.status(status).json({
      message: clientMessage,
    });
  });

  // Catch-all 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({ message: "Route not found" });
  });

  
};

export default Router;
