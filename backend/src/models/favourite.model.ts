export interface Favourite {
  id: number;
  userId: number;
  propertyId: string;
  propertyTitle?: string;
  propertyCity?: string;
  createdAt: Date;
}
