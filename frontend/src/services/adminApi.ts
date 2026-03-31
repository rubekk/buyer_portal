import { 
  createPropertyApi, 
  getPropertiesApi, 
  loginApi as adminLoginApiBase,
  getMeApi as getAdminMeApiBase,
  AuthResponse,
  User,
  Favourite,
  updatePropertyApi as updatePropertyApiBase,
  getUsersApi as getUsersListApi,
  getUserFavouritesApi as getUserFavouritesApiByUserId
} from "@/services/api";
import { Property } from "@/data/properties";

export interface AdminAuthResponse extends AuthResponse {}

export async function adminLoginApi(email: string, password: string): Promise<AdminAuthResponse> {
  const response = await adminLoginApiBase(email, password);
  if (response.user.role !== "admin") {
    throw new Error("Unauthorized: Only admins can login to the admin portal");
  }
  localStorage.setItem("admin_auth_token", response.token);
  return response;
}

export async function getAdminMeApi(): Promise<User> {
  return getAdminMeApiBase(undefined, "admin_auth_token");
}

export async function listAdminPropertiesApi(): Promise<Property[]> {
  return getPropertiesApi();
}

export async function addPropertyApi(input: {
  title: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string | null;
}): Promise<Property> {
  return createPropertyApi(input, "admin_auth_token");
}

export async function updatePropertyApi(
  propertyId: number,
  input: { title?: string; city?: string; price?: number; bedrooms?: number; bathrooms?: number; imageUrl?: string | null }
): Promise<Property> {
  return updatePropertyApiBase(propertyId, input, "admin_auth_token");
}

export async function listUsersApi(): Promise<User[]> {
  return getUsersListApi(undefined, "admin_auth_token");
}

export async function getUserFavouritesApi(userId: number): Promise<Favourite[]> {
  return getUserFavouritesApiByUserId(userId, "admin_auth_token");
}

export async function deletePropertyApi(): Promise<never> {
  throw new Error("Property delete endpoint is not available in the current backend");
}

export { getUsersListApi, getUserFavouritesApiByUserId };
