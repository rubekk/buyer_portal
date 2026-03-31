export interface Property {
  id: number;
  title: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string | null;
  createdAt: Date;
}

export interface CreatePropertyInput {
  title: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string | null;
}
