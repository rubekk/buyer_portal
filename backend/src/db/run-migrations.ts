import fs from "node:fs/promises";
import path from "node:path";
import { pool } from "./pool";

const migrate = async (): Promise<void> => {
  const schemaPath = path.resolve(__dirname, "schema.sql");
  const sql = await fs.readFile(schemaPath, "utf-8");

  await pool.query(sql);
  await pool.end();

  console.log("Database schema initialized successfully.");
};

migrate().catch((error: unknown) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
