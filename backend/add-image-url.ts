import { pool } from "./src/db/pool";
import { config } from "dotenv";
config();

const updateDb = async () => {
  try {
    await pool.query("ALTER TABLE properties ADD COLUMN IF NOT EXISTS image_url TEXT;");
    console.log("Database updated successfully with image_url column.");
  } catch (error) {
    console.error("Failed to update database:", error);
  } finally {
    await pool.end();
  }
};

updateDb();
