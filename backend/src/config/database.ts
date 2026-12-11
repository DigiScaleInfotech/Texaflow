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
    checks[`${table}.${column}`] = false;
  }

  try {
    const tables = Array.from(new Set(pairs.map(([t]) => t)));
    const rows: Array<{ table_name: string; column_name: string }> =
      await AppDataSource.query(
        `SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ANY($1)`,
        [tables]
      );
    const present = new Set(rows.map((r) => `${r.table_name}.${r.column_name}`));
    for (const [table, column] of pairs) {
      checks[`${table}.${column}`] = present.has(`${table}.${column}`);
    }
  } catch {
    // leave defaults (false)
  }
  return checks;
}

async function migrateLegacyGlobalCodeUniqueIndexes(): Promise<void> {
  try {
    await AppDataSource.query(`
      DO $tf_mig$
      DECLARE
        rec RECORD;
      BEGIN
        FOR rec IN
          SELECT c.conname, t.relname AS tbl
          FROM pg_constraint c
          JOIN pg_class t ON t.oid = c.conrelid
          JOIN pg_namespace n ON n.oid = t.relnamespace
          JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = c.conkey[1]
          WHERE n.nspname = current_schema()
            AND c.contype = 'u'
            AND array_length(c.conkey, 1) = 1
            AND (
              (t.relname = 'customers' AND a.attname = 'cus_id') OR
              (t.relname = 'orders' AND a.attname = 'or_id') OR
              (t.relname = 'challans' AND a.attname = 'ch_id') OR
              (t.relname = 'expenses' AND a.attname = 'exp_id')
            )
        LOOP
          EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', rec.tbl, rec.conname);
        END LOOP;

        FOR rec IN
          SELECT idx.relname AS idx_name
          FROM pg_index i
          JOIN pg_class idx ON idx.oid = i.indexrelid
          JOIN pg_class tbl ON tbl.oid = i.indrelid
          JOIN pg_namespace n ON n.oid = tbl.relnamespace
          JOIN pg_attribute a ON a.attrelid = tbl.oid AND a.attnum = i.indkey[0]
          WHERE n.nspname = current_schema()
            AND i.indisunique = true
            AND i.indisprimary = false
            AND i.indnatts = 1
            AND (
              (tbl.relname = 'customers' AND a.attname = 'cus_id') OR
              (tbl.relname = 'orders' AND a.attname = 'or_id') OR
              (tbl.relname = 'challans' AND a.attname = 'ch_id') OR
              (tbl.relname = 'expenses' AND a.attname = 'exp_id')
            )
        LOOP
          EXECUTE format('DROP INDEX IF EXISTS %I', rec.idx_name);
        END LOOP;
      END $tf_mig$;
    `);
  } catch (err) {
    console.warn("Legacy global unique index migration notice:", err);
  }
}

/**
 * Safely applies only additive TypeORM schema changes (missing enum types, tables,
 * columns, and indexes) in batched PL/pgSQL blocks so legacy production databases
 * sync in a few round-trips without crashing on boot due to un-defaulted NOT NULL columns.
 */
async function syncMissingSchemaSafe(): Promise<void> {
  if (process.env.DB_SAFE_SYNC === "false") {
    schemaSyncReport.status = "skipped_disabled";
    schemaSyncReport.criticalChecks = await runCriticalSchemaChecks();
    return;
  }

  try {
    await migrateLegacyGlobalCodeUniqueIndexes();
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

    const safeStatements: Array<{ sql: string; parameters?: any[]; isAlterNotNull: boolean }> = [];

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

      safeStatements.push({
        sql,
        parameters: item.parameters,
        isAlterNotNull: isSafeAlterAdd && /\bNOT NULL\b/i.test(sql),
      });
    }

    console.log(
      `Schema check: applying ${safeStatements.length} additive updates safely (from ${queries.length} planned)...`
    );

    const canBatch = (stmt: { sql: string; parameters?: any[] }) =>
      (!stmt.parameters || stmt.parameters.length === 0) &&
      !/\$q\$|\$tf_sync\$/i.test(stmt.sql);

    const CHUNK_SIZE = 35;
    let i = 0;

    while (i < safeStatements.length) {
      const current = safeStatements[i];

      if (!canBatch(current)) {
        try {
          await AppDataSource.query(current.sql, current.parameters);
          schemaSyncReport.appliedQueries += 1;
        } catch (err: any) {
          if (current.isAlterNotNull && err?.code === "23502") {
            try {
              const nullableSql = current.sql.replace(/\s+NOT NULL\b/gi, "");
              await AppDataSource.query(nullableSql, current.parameters);
              schemaSyncReport.appliedQueries += 1;
              schemaSyncReport.fallbackQueries += 1;
              i += 1;
              continue;
            } catch (retryErr: any) {
              schemaSyncReport.noticeCount += 1;
              if (schemaSyncReport.sampleNotices.length < 5) {
                schemaSyncReport.sampleNotices.push(
                  String(retryErr?.message || retryErr).slice(0, 160)
                );
              }
            }
          } else {
            schemaSyncReport.noticeCount += 1;
            if (schemaSyncReport.sampleNotices.length < 5) {
              schemaSyncReport.sampleNotices.push(
                String(err?.message || current.sql).slice(0, 160)
              );
            }
          }
        }
        i += 1;
        continue;
      }

      const chunk: typeof safeStatements = [];
      while (
        i < safeStatements.length &&
        chunk.length < CHUNK_SIZE &&
        canBatch(safeStatements[i])
      ) {
        chunk.push(safeStatements[i]);
        i += 1;
      }

      const blockBodies = chunk.map((stmt) => {
        if (stmt.isAlterNotNull) {
          const nullableSql = stmt.sql.replace(/\s+NOT NULL\b/gi, "");
          return `  BEGIN EXECUTE $q$${stmt.sql}$q$; EXCEPTION WHEN not_null_violation THEN BEGIN EXECUTE $q$${nullableSql}$q$; EXCEPTION WHEN others THEN NULL; END; WHEN others THEN NULL; END;`;
        }
        return `  BEGIN EXECUTE $q$${stmt.sql}$q$; EXCEPTION WHEN others THEN NULL; END;`;
      });

      const batchSql = `DO $tf_sync$\nBEGIN\n${blockBodies.join("\n")}\nEND $tf_sync$;`;
      try {
        await AppDataSource.query(batchSql);
        schemaSyncReport.appliedQueries += chunk.length;
      } catch (batchErr: any) {
        schemaSyncReport.noticeCount += 1;
        if (schemaSyncReport.sampleNotices.length < 5) {
          schemaSyncReport.sampleNotices.push(
            `batch: ${String(batchErr?.message || batchErr).slice(0, 140)}`
          );
        }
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
