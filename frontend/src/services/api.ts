import {
  ApiProperty,
  Property,
  mapApiPropertiesToProperties,
  mapApiPropertyToProperty
} from "@/data/properties";
import { httpRequest } from "@/services/http";

type UserRole = "buyer" | "seller" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Favourite {
  id: number;
  userId: number;
  propertyId: string;
  propertyTitle?: string;
  propertyCity?: string;
  createdAt: string;
}

interface CreatePropertyInput {
  title: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string | null;
}

interface UpdateUserInput {
  name?: string;
  role?: UserRole;
}

const unwrapAuthResponse = (value: unknown): AuthResponse => {
  if (value && typeof value === "object" && "data" in value) {
    return (value as { data: AuthResponse }).data;
  }

  return value as AuthResponse;
};

export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  const response = await httpRequest<AuthResponse | { data: AuthResponse }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });

  return unwrapAuthResponse(response);
}

export async function registerApi(name: string, email: string, password: string): Promise<AuthResponse> {
  const response = await httpRequest<AuthResponse | { data: AuthResponse }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password, role: "buyer" })
  });

  return unwrapAuthResponse(response);
}

export async function getMeApi(token?: string, tokenStorageKey = "auth_token"): Promise<User> {
  return httpRequest<User>("/me", {
    method: "GET",
    token,
    tokenStorageKey
  });
}

export async function getPropertiesApi(filters: {
  search?: string;
  bedrooms?: number;
  bathrooms?: number;
} = {}): Promise<Property[]> {
  const queryParams = new URLSearchParams();
  if (filters.search) queryParams.set("search", filters.search);
  if (filters.bedrooms !== undefined) queryParams.set("bedrooms", String(filters.bedrooms));
  if (filters.bathrooms !== undefined) queryParams.set("bathrooms", String(filters.bathrooms));

  const queryString = queryParams.toString();
  const url = queryString ? `/properties?${queryString}` : "/properties";

  const data = await httpRequest<ApiProperty[]>(url, { method: "GET" });
  return mapApiPropertiesToProperties(data);
}

export async function getPropertyByIdApi(propertyId: string): Promise<Property> {
  const data = await httpRequest<ApiProperty>(`/properties/${propertyId}`, { method: "GET" });
  return mapApiPropertyToProperty(data);
}

export async function createPropertyApi(
  input: CreatePropertyInput,
  tokenStorageKey = "admin_auth_token"
): Promise<Property> {
  const data = await httpRequest<ApiProperty>("/properties", {
    method: "POST",
    tokenStorageKey,
    body: JSON.stringify(input)
  });

  return mapApiPropertyToProperty(data);
}

export async function updatePropertyApi(
  propertyId: number,
  input: Partial<CreatePropertyInput>,
  tokenStorageKey = "admin_auth_token"
): Promise<Property> {
  const data = await httpRequest<ApiProperty>(`/properties/${propertyId}`, {
    method: "PUT",
    tokenStorageKey,
    body: JSON.stringify(input)
  });

  return mapApiPropertyToProperty(data);
}

export async function getFavouritesApi(): Promise<Favourite[]> {
  return httpRequest<Favourite[]>("/favourites", {
    method: "GET",
    tokenStorageKey: "auth_token"
  });
}

export async function addFavouriteApi(propertyId: string): Promise<Favourite> {
  return httpRequest<Favourite>(`/favourites/${propertyId}`, {
    method: "POST",
    tokenStorageKey: "auth_token"
  });
}

export async function removeFavouriteApi(propertyId: string): Promise<{ message: string }> {
  return httpRequest<{ message: string }>(`/favourites/${propertyId}`, {
    method: "DELETE",
    tokenStorageKey: "auth_token"
  });
}

export async function updateUserApi(
  input: UpdateUserInput,
  tokenStorageKey = "auth_token"
): Promise<User> {
  return httpRequest<User>("/me", {
    method: "PUT",
    tokenStorageKey,
    body: JSON.stringify(input)
  });
}

export async function getUsersApi(
  token?: string,
  tokenStorageKey = "admin_auth_token"
): Promise<User[]> {
  return httpRequest<User[]>("/users", {
    method: "GET",
    token,
    tokenStorageKey
  });
}

export async function getUserFavouritesApi(
  userId: number,
  tokenStorageKey = "admin_auth_token"
): Promise<Favourite[]> {
  return httpRequest<Favourite[]>(`/users/${userId}/favourites`, {
    method: "GET",
    tokenStorageKey
  });
}

export async function uploadImageApi(
  file: File,
  tokenStorageKey = "admin_auth_token"
): Promise<{ imageUrl: string }> {
  const formData = new FormData();
  formData.append("image", file);

  return httpRequest<{ imageUrl: string }>("/upload", {
    method: "POST",
    tokenStorageKey,
    body: formData,
    // Note: Do NOT set Content-Type header for FormData, fetch will set it with boundary
    headers: {} 
  });
}
