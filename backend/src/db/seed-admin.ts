import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

dotenv.config();

const requiredEnv = [
  "DATABASE_URL",
  "ADMIN_NAME",
  "ADMIN_EMAIL",
  "ADMIN_ROLE",
  "ADMIN_PASSWORD"
] as const;

for (const key of requiredEnv) {
  if (!process.env[key] || !process.env[key]?.trim()) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const databaseUrl = process.env.DATABASE_URL as string;
const adminName = (process.env.ADMIN_NAME as string).trim();
const adminEmail = (process.env.ADMIN_EMAIL as string).trim().toLowerCase();
const adminRole = (process.env.ADMIN_ROLE as string).trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD as string;

if (adminRole !== "admin" && adminRole !== "buyer") {
  throw new Error("ADMIN_ROLE must be either admin or buyer");
}

const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10);

const pool = new Pool({
  connectionString: databaseUrl
});

const seedAdmin = async (): Promise<void> => {
  const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

  const result = await pool.query<{
    id: number;
    name: string;
    email: string;
    role: string;
  }>(
    `
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (email)
    DO UPDATE SET
      name = EXCLUDED.name,
      password_hash = EXCLUDED.password_hash,
      role = EXCLUDED.role
    RETURNING id, name, email, role
    `,
    [adminName, adminEmail, passwordHash, adminRole]
  );

  const admin = result.rows[0];

  console.log(
    `Admin user seeded successfully: id=${admin.id}, email=${admin.email}, role=${admin.role}`
  );
};

seedAdmin()
  .catch((error: unknown) => {
    console.error("Failed to seed admin user:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
