import { pool } from "./src/db/pool";
import { config } from "dotenv";
config();

const checkSchema = async () => {
  try {
    const res = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'properties';");
    console.log(res.rows);
  } catch (error) {
    console.error(error);
  } finally {
    await pool.end();
  }
};

checkSchema();
