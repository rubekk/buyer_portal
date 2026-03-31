export interface Property {
  id: string;
  name: string;
  location: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  image: string;
}

export interface ApiProperty {
  id: number;
  title: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string | null;
  createdAt: string;
}

const PROPERTY_IMAGES = [
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&q=80",
  "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=900&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=900&q=80",
  "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=900&q=80"
];

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export const mapApiPropertyToProperty = (property: ApiProperty): Property => {
  const imageIndex = Math.abs(property.id) % PROPERTY_IMAGES.length;

  return {
    id: String(property.id),
    name: property.title,
    location: property.city,
    price: usdFormatter.format(property.price),
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    sqft: Math.max(500, property.bedrooms * 550),
    image: property.imageUrl || PROPERTY_IMAGES[imageIndex]
  };
};

export const mapApiPropertiesToProperties = (properties: ApiProperty[]): Property[] => {
  return properties.map(mapApiPropertyToProperty);
};
