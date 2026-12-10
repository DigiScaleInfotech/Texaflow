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

export interface SchemaSyncReport {
  buildVersion: string;
  nodeEnv: string;
  synchronize: boolean;
  status: "pending" | "skipped_sync_enabled" | "skipped_disabled" | "up_to_date" | "applied" | "failed";
  plannedQueries: number;
  appliedQueries: number;
  fallbackQueries: number;
  noticeCount: number;
  sampleNotices: string[];
  error: string | null;
  criticalChecks: Record<string, boolean>;
}

const BUILD_VERSION = "2026-12-10-schema-v2";

let schemaSyncReport: SchemaSyncReport = {
  buildVersion: BUILD_VERSION,
  nodeEnv: process.env.NODE_ENV || "undefined",
  synchronize: shouldSynchronize,
  status: shouldSynchronize ? "skipped_sync_enabled" : "pending",
  plannedQueries: 0,
  appliedQueries: 0,
  fallbackQueries: 0,
  noticeCount: 0,
  sampleNotices: [],
  error: null,
  criticalChecks: {},
};

export function getSchemaSyncReport(): SchemaSyncReport {
  return schemaSyncReport;
}

async function runCriticalSchemaChecks(): Promise<Record<string, boolean>> {
  const checks: Record<string, boolean> = {};
  const pairs: Array<[string, string]> = [
    ["challans", "id"],
    ["challan_items", "id"],
    ["categories", "id"],
    ["expenses", "exp_id"],
    ["expenses", "title"],
    ["bill_items", "unit"],
    ["customers", "cus_id"],
    ["orders", "or_id"],
    ["products", "categoryId"],
  ];

  for (const [table, column] of pairs) {
    try {
      const rows = await AppDataSource.query(
        `SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = $1 AND column_name = $2 LIMIT 1`,
        [table, column]
      );
      checks[`${table}.${column}`] = Array.isArray(rows) && rows.length > 0;
    } catch {
      checks[`${table}.${column}`] = false;
    }
  }
  return checks;
}

/**
 * Safely applies only additive TypeORM schema changes (missing enum types, tables,
 * columns, and indexes) so legacy production databases never crash on boot due to
 * un-defaulted NOT NULL columns or destructive ALTER/DROP operations.
 */
async function syncMissingSchemaSafe(): Promise<void> {
  if (process.env.DB_SAFE_SYNC === "false") {
    schemaSyncReport.status = "skipped_disabled";
    schemaSyncReport.criticalChecks = await runCriticalSchemaChecks();
    return;
  }

  try {
    const schemaBuilder = AppDataSource.driver.createSchemaBuilder();
    const sqlInMemory = await schemaBuilder.log();
    const queries = sqlInMemory?.upQueries || [];
    schemaSyncReport.plannedQueries = queries.length;

    if (queries.length === 0) {
      console.log("Schema check: all tables and columns are up to date");
      schemaSyncReport.status = "up_to_date";
      schemaSyncReport.criticalChecks = await runCriticalSchemaChecks();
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
        schemaSyncReport.appliedQueries += 1;
      } catch (err: any) {
        // Retry adding a column without NOT NULL if table already has legacy rows
        if (isSafeAlterAdd && err?.code === "23502" && /\bNOT NULL\b/i.test(sql)) {
          try {
            const nullableSql = sql.replace(/\s+NOT NULL\b/gi, "");
            await AppDataSource.query(nullableSql, item.parameters);
            schemaSyncReport.appliedQueries += 1;
            schemaSyncReport.fallbackQueries += 1;
            console.log(`Applied nullable fallback for: ${nullableSql.slice(0, 120)}`);
            continue;
          } catch (retryErr: any) {
            schemaSyncReport.noticeCount += 1;
            if (schemaSyncReport.sampleNotices.length < 5) {
              schemaSyncReport.sampleNotices.push(String(retryErr?.message || retryErr).slice(0, 160));
            }
            console.warn("Schema sync retry warning:", retryErr?.message || retryErr);
          }
        }
        schemaSyncReport.noticeCount += 1;
        if (schemaSyncReport.sampleNotices.length < 5) {
          schemaSyncReport.sampleNotices.push(String(err?.message || sql).slice(0, 160));
        }
        console.warn("Schema sync notice:", err?.message || sql.slice(0, 120));
      }
    }

    schemaSyncReport.status = "applied";
    schemaSyncReport.criticalChecks = await runCriticalSchemaChecks();
    console.log("Safe additive schema sync completed", schemaSyncReport.criticalChecks);
  } catch (err: any) {
    schemaSyncReport.status = "failed";
    schemaSyncReport.error = String(err?.message || err).slice(0, 300);
    schemaSyncReport.criticalChecks = await runCriticalSchemaChecks();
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
    } else {
      schemaSyncReport.criticalChecks = await runCriticalSchemaChecks();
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
