import { DataSource, LoggerOptions } from "typeorm";
import path from "path";
import dotenv from "dotenv";
import { User } from "../entities/user.entity";
import { Organization } from "../entities/organization.entity";
import { Address } from "../entities/address.entity";
import { SubscriptionPlan } from "../entities/subscription-plan.entity";
import { OrganizationSubscription } from "../entities/organization-subscription.entity";
import { Session } from "../entities/session.entity";
import { Notification } from "../entities/notification.entity";
import { Customer } from "../entities/customer.entity";
import { Product } from "../entities/product.entity";

// Load environment variables
dotenv.config();

// Configuration for the connection
// Only force destructive TypeORM synchronize when DB_SYNCHRONIZE=force (in dev, runs automatically).
// In production, connectDatabase() runs syncMissingSchemaSafe() to safely add missing tables/columns without failing on legacy rows.
const shouldSynchronize =
  process.env.DB_SYNCHRONIZE === "force" ||
  process.env.NODE_ENV !== "production";

export const config = {
  type: "postgres" as const,
  ...(process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || "5432"),
        username: process.env.DB_USERNAME || "postgres",
        password: process.env.DB_PASSWORD || "988716",
        database: process.env.DB_NAME || "textiles_db",
      }),
  entities: [
    User,
    Organization,
    Address,
    Session,
    OrganizationSubscription,
    Notification,
    Customer,
    SubscriptionPlan,
    Product, // Add Product entity here
  ],
  synchronize: shouldSynchronize,
  logging:
    process.env.TYPEORM_LOGGING === "true"
      ? true
      : (["error"] as LoggerOptions),
};

// Create and configure the DataSource
export const AppDataSource = new DataSource({
  ...config,
  entities: [
    ...config.entities,
    path.join(__dirname, "../entities/**/*.entity{.ts,.js}"),
  ],
  migrations: [path.join(__dirname, "../migrations/**/*{.ts,.js}")],
  subscribers: [path.join(__dirname, "../subscribers/**/*{.ts,.js}")],
  ssl:
    process.env.DB_SSL === "true"
      ? { rejectUnauthorized: false }
      : false,
  cache:
    process.env.NODE_ENV === "production"
      ? {
          duration: 30000, // 30 seconds cache in production
        }
      : false,
});

// Initialize connection
let initialized = false;

/**
 * Safely applies only additive TypeORM schema changes (missing enum types, tables,
 * columns, and indexes) so legacy production databases never crash on boot due to
 * un-defaulted NOT NULL columns or destructive ALTER/DROP operations.
 */
async function syncMissingSchemaSafe(): Promise<void> {
  if (process.env.DB_SAFE_SYNC === "false") return;

  try {
    const schemaBuilder = AppDataSource.driver.createSchemaBuilder();
    const sqlInMemory = await schemaBuilder.log();
    const queries = sqlInMemory?.upQueries || [];

    if (queries.length === 0) {
      console.log("Schema check: all tables and columns are up to date");
      return;
    }

    console.log(`Schema check: applying ${queries.length} additive updates safely...`);

    for (const item of queries) {
      const sql = (item.query || "").trim();
      const upper = sql.toUpperCase();

      const isSafeCreate =
        upper.startsWith("CREATE TYPE ") ||
        upper.startsWith("CREATE TABLE ") ||
        upper.startsWith("CREATE INDEX ") ||
        upper.startsWith("CREATE UNIQUE INDEX ");
      const isSafeAlterAdd =
        upper.startsWith("ALTER TABLE ") &&
        upper.includes(" ADD ") &&
        !upper.includes(" DROP ");

      if (!isSafeCreate && !isSafeAlterAdd) {
        continue;
      }

      try {
        await AppDataSource.query(sql, item.parameters);
      } catch (err: any) {
        // Retry adding a column without NOT NULL if table already has legacy rows
        if (isSafeAlterAdd && err?.code === "23502" && /\bNOT NULL\b/i.test(sql)) {
          try {
            const nullableSql = sql.replace(/\s+NOT NULL\b/gi, "");
            await AppDataSource.query(nullableSql, item.parameters);
            console.log(`Applied nullable fallback for: ${nullableSql.slice(0, 120)}`);
            continue;
          } catch (retryErr: any) {
            console.warn("Schema sync retry warning:", retryErr?.message || retryErr);
          }
        }
        console.warn("Schema sync notice:", err?.message || sql.slice(0, 120));
      }
    }

    console.log("Safe additive schema sync completed");
  } catch (err) {
    console.warn("Safe schema sync skipped due to error:", err);
  }
}

export async function connectDatabase() {
  if (!initialized) {
    await AppDataSource.initialize();
    initialized = true;
    console.log("Database connection established");

    if (!shouldSynchronize) {
      await syncMissingSchemaSafe();
    }
  }
  return AppDataSource;
}

export function getDataSource() {
  if (!initialized) {
    throw new Error("DataSource not initialized. Call connectDatabase first.");
  }
  return AppDataSource;
}

export function getRepository<T>(entity: any) {
  return getDataSource().getRepository(entity);
}
