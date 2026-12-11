import "reflect-metadata";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { connectDatabase, AppDataSource } from "../config/database";
import { buildBackupSnapshot } from "../controllers/admin.controller";

dotenv.config();

async function runBackup() {
  await connectDatabase();
  const snapshot = await buildBackupSnapshot();

  const backupDir = path.resolve(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outPath = path.join(backupDir, `texaflow-backup-${stamp}.json`);
  fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2), "utf8");

  console.log(`Backup written to ${outPath}`);
  console.log("Record counts:", snapshot.counts);

  await AppDataSource.destroy();
}

runBackup().catch((err) => {
  console.error("Backup failed:", err);
  process.exit(1);
});
