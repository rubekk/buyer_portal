import { BaseRepository } from "./base.repository";
import { PublicUser, User, UserRole } from "../models/user.model";

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date;
}

export class UserRepository extends BaseRepository {
  async createUser(params: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }): Promise<PublicUser> {
    const result = await this.query<UserRow>(
      `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, password_hash, role, created_at
      `,
      [params.name, params.email, params.passwordHash, params.role]
    );

    const row = result.rows[0];

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role
    };
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await this.query<UserRow>(
      `
      SELECT id, name, email, password_hash, role, created_at
      FROM users
      WHERE email = $1
      `,
      [email]
    );

    if (result.rowCount === 0) {
      return null;
    }

    const row = result.rows[0];

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      createdAt: row.created_at
    };
  }

  async findPublicById(id: number): Promise<PublicUser | null> {
    const result = await this.query<Pick<UserRow, "id" | "name" | "email" | "role">>(
      `
      SELECT id, name, email, role
      FROM users
      WHERE id = $1
      `,
      [id]
    );

    if (result.rowCount === 0) {
      return null;
    }

    const row = result.rows[0];

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role
    };
  }

  async listPublicUsers(): Promise<PublicUser[]> {
    const result = await this.query<Pick<UserRow, "id" | "name" | "email" | "role">>(
      `
      SELECT id, name, email, role
      FROM users
      ORDER BY created_at DESC
      `
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role
    }));
  }

  async updateUser(
    userId: number,
    params: { name?: string; role?: UserRole }
  ): Promise<PublicUser | null> {
    const updates: string[] = [];
    const queryParams: unknown[] = [userId];
    let paramIndex = 2;

    if (params.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      queryParams.push(params.name);
      paramIndex++;
    }

    if (params.role !== undefined) {
      updates.push(`role = $${paramIndex}`);
      queryParams.push(params.role);
      paramIndex++;
    }

    if (updates.length === 0) {
      return this.findPublicById(userId);
    }

    const result = await this.query<Pick<UserRow, "id" | "name" | "email" | "role">>(
      `
      UPDATE users
      SET ${updates.join(", ")}
      WHERE id = $1
      RETURNING id, name, email, role
      `,
      queryParams
    );

    if (result.rowCount === 0) {
      return null;
    }

    const row = result.rows[0];

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role
    };
  }
}
