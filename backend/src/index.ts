import "reflect-metadata"; // Important: this should be the first import
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import fileUpload from "express-fileupload"; // <-- Add this import
import { connectDatabase } from "./config/database";
import { runSeeds } from "./seeds/index";
import { setupGlobalMiddleware } from "./middleware";
import { setupRoutes } from "./routes";
import { initializeScheduler } from "./scheduler";
import { LocationController } from "./controllers/location.controller";
import { initializeWorkers } from "./workers";
import { WebSocketNotificationService } from "./services/websocket-notification.service";
import { reportServerError } from "./utils/error-reporter";

dotenv.config();
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Basic security headers for API responses
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (process.env.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

const PORT = process.env.PORT || 9000;

// Middleware
app.use(
  express.json({
    limit: "50mb", // Increase JSON payload limit to 50MB
  }),

  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Log the request method and URL
    // console.log(`pass 1`);
    next();
  }
);
app.use(
  express.urlencoded({
    limit: "50mb",
    extended: true,
  }),
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Log the request method and URL
    // console.log(`pass 2`);
    next();
  }
); // Also increase URL-encoded payload limit
app.use(cookieParser());
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
  : ["http://localhost:3000"];

console.log("allowedOrigins", allowedOrigins);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Update file upload middleware config for larger files and better error handling
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
    limits: {
      fileSize: 50 * 1024 * 1024, // 20MB limit
    },
    abortOnLimit: true,
    createParentPath: true,
    debug: process.env.NODE_ENV === "development", // Enable debug in development mode
    safeFileNames: true, // Replace special characters in filenames
    preserveExtension: true, // Preserve file extension
  }),
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Log the request method and URL
    // console.log(`pass 4`);
    next();
  }
);

// Apply global middleware
// setupGlobalMiddleware(app );

// Routes
setupRoutes(app);

// Database connection and server start
async function startServer() {
  try {
    if (process.env.NODE_ENV === "production") {
      if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET === "your-secret-key" ||
        !process.env.JWT_REFRESH_SECRET ||
        process.env.JWT_REFRESH_SECRET === "your-refresh-secret-key"
      ) {
        console.warn(
          "[SECURITY WARNING] JWT_SECRET / JWT_REFRESH_SECRET should be set to strong unique values in production."
        );
      }
    }

    // Connect to the database
    await connectDatabase();

    // Run seeds (with error handling inside runSeeds)
    await runSeeds();

    // Initialize background workers
    initializeWorkers();

    // Initialize scheduler for cron jobs
    initializeScheduler();

    // Load location data
    LocationController.initializeLocationData();
    console.log("Location data initialized for API use");

    // Create server instead of starting app directly
    const server = require("http").createServer(app);

    // Initialize WebSocket notification server
    WebSocketNotificationService.initialize(server);

    // Start the server
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    await reportServerError("start_server_fatal", error);
    process.exit(1);
  }
}

process.on("unhandledRejection", (reason) => {
  void reportServerError("unhandled_rejection", reason);
});

process.on("uncaughtException", (error) => {
  void reportServerError("uncaught_exception", error);
});

startServer();
