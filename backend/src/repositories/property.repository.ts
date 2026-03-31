import { CreatePropertyInput, Property } from "../models/property.model";
import { BaseRepository } from "./base.repository";

interface PropertyRow {
  id: number;
  title: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  image_url: string | null;
  created_at: Date;
}

export class PropertyRepository extends BaseRepository {
  async findAll(filters: { search?: string; bedrooms?: number; bathrooms?: number } = {}): Promise<Property[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (filters.search) {
      conditions.push(`(title ILIKE $${paramIndex} OR city ILIKE $${paramIndex})`);
      params.push(`%${filters.search}%`);
      paramIndex++;
    }

    if (filters.bedrooms !== undefined) {
      conditions.push(`bedrooms >= $${paramIndex}`);
      params.push(filters.bedrooms);
      paramIndex++;
    }

    if (filters.bathrooms !== undefined) {
      conditions.push(`bathrooms >= $${paramIndex}`);
      params.push(filters.bathrooms);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const result = await this.query<PropertyRow>(
      `
      SELECT id, title, city, price, bedrooms, bathrooms, image_url, created_at
      FROM properties
      ${whereClause}
      ORDER BY created_at DESC
      `,
      params
    );

    return result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      city: row.city,
      price: Number(row.price),
      bedrooms: row.bedrooms,
      bathrooms: Number(row.bathrooms || 0),
      imageUrl: row.image_url,
      createdAt: row.created_at
    }));
  }

  async findById(propertyId: number): Promise<Property | null> {
    const result = await this.query<PropertyRow>(
      `
      SELECT id, title, city, price, bedrooms, bathrooms, image_url, created_at
      FROM properties
      WHERE id = $1
      `,
      [propertyId]
    );

    if (result.rowCount === 0) {
      return null;
    }

    const row = result.rows[0];

    return {
      id: row.id,
      title: row.title,
      city: row.city,
      price: Number(row.price),
      bedrooms: row.bedrooms,
      bathrooms: Number(row.bathrooms || 0),
      imageUrl: row.image_url,
      createdAt: row.created_at
    };
  }

  async create(input: CreatePropertyInput): Promise<Property> {
    const result = await this.query<PropertyRow>(
      `
      INSERT INTO properties (title, city, price, bedrooms, bathrooms, image_url)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, title, city, price, bedrooms, bathrooms, image_url, created_at
      `,
      [input.title, input.city, input.price, input.bedrooms, input.bathrooms, input.imageUrl]
    );

    const row = result.rows[0];

    return {
      id: row.id,
      title: row.title,
      city: row.city,
      price: Number(row.price),
      bedrooms: row.bedrooms,
      bathrooms: Number(row.bathrooms || 0),
      imageUrl: row.image_url,
      createdAt: row.created_at
    };
  }

  async update(
    propertyId: number,
    input: Partial<CreatePropertyInput>
  ): Promise<Property | null> {
    const updates: string[] = [];
    const params: unknown[] = [propertyId];
    let paramIndex = 2;

    if (input.title !== undefined) {
      updates.push(`title = $${paramIndex}`);
      params.push(input.title);
      paramIndex++;
    }

    if (input.city !== undefined) {
      updates.push(`city = $${paramIndex}`);
      params.push(input.city);
      paramIndex++;
    }

    if (input.price !== undefined) {
      updates.push(`price = $${paramIndex}`);
      params.push(input.price);
      paramIndex++;
    }

    if (input.bedrooms !== undefined) {
      updates.push(`bedrooms = $${paramIndex}`);
      params.push(input.bedrooms);
      paramIndex++;
    }

    if (input.bathrooms !== undefined) {
      updates.push(`bathrooms = $${paramIndex}`);
      params.push(input.bathrooms);
      paramIndex++;
    }

    if (input.imageUrl !== undefined) {
      updates.push(`image_url = $${paramIndex}`);
      params.push(input.imageUrl);
      paramIndex++;
    }

    if (updates.length === 0) {
      return this.findById(propertyId);
    }

    const result = await this.query<PropertyRow>(
      `
      UPDATE properties
      SET ${updates.join(", ")}
      WHERE id = $1
      RETURNING id, title, city, price, bedrooms, bathrooms, image_url, created_at
      `,
      params
    );

    if (result.rowCount === 0) {
      return null;
    }

    const row = result.rows[0];

    return {
      id: row.id,
      title: row.title,
      city: row.city,
      price: Number(row.price),
      bedrooms: row.bedrooms,
      bathrooms: Number(row.bathrooms || 0),
      imageUrl: row.image_url,
      createdAt: row.created_at
    };
  }
}
