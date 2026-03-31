import { BaseRepository } from "./base.repository";
import { Favourite } from "../models/favourite.model";

interface FavouriteRow {
  id: number;
  user_id: number;
  property_id: string;
  property_title?: string;
  property_city?: string;
  created_at: Date;
}

export class FavouriteRepository extends BaseRepository {
  async listByUserId(userId: number): Promise<Favourite[]> {
    const result = await this.query<FavouriteRow>(
      `
      SELECT f.id, f.user_id, f.property_id, f.created_at, p.title as property_title, p.city as property_city
      FROM favourites f
      LEFT JOIN properties p ON p.id::text = f.property_id
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC
      `,
      [userId]
    );

    return result.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      propertyId: row.property_id,
      propertyTitle: row.property_title,
      propertyCity: row.property_city,
      createdAt: row.created_at
    }));
  }

  async add(userId: number, propertyId: string): Promise<Favourite> {
    const result = await this.query<FavouriteRow>(
      `
      INSERT INTO favourites (user_id, property_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, property_id)
      DO UPDATE SET property_id = EXCLUDED.property_id
      RETURNING id, user_id, property_id, created_at
      `,
      [userId, propertyId]
    );

    const row = result.rows[0];

    return {
      id: row.id,
      userId: row.user_id,
      propertyId: row.property_id,
      createdAt: row.created_at
    };
  }

  async remove(userId: number, propertyId: string): Promise<boolean> {
    const result = await this.query(
      `
      DELETE FROM favourites
      WHERE user_id = $1 AND property_id = $2
      `,
      [userId, propertyId]
    );

    return (result.rowCount ?? 0) > 0;
  }
}
