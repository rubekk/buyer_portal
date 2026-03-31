import { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/http-error";
import { UserRole } from "../models/user.model";

const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === "string" && value.trim().length > 0;
};

const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validateRegisterInput = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { name, email, password, role } = req.body as {
    name?: unknown;
    email?: unknown;
    password?: unknown;
    role?: unknown;
  };

  if (!isNonEmptyString(name)) {
    next(new HttpError(400, "name is required"));
    return;
  }

  if (!isNonEmptyString(email) || !isValidEmail(email)) {
    next(new HttpError(400, "A valid email is required"));
    return;
  }

  if (!isNonEmptyString(password) || password.length < 6) {
    next(new HttpError(400, "password must be at least 6 characters"));
    return;
  }

  if (role !== undefined && role !== "buyer" && role !== "seller" && role !== "admin") {
    next(new HttpError(400, "role must be one of: buyer, seller, admin"));
    return;
  }

  req.body = {
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    role: (role as UserRole | undefined) ?? "buyer"
  };

  next();
};

export const validateLoginInput = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { email, password } = req.body as {
    email?: unknown;
    password?: unknown;
  };

  if (!isNonEmptyString(email) || !isValidEmail(email)) {
    next(new HttpError(400, "A valid email is required"));
    return;
  }

  if (!isNonEmptyString(password)) {
    next(new HttpError(400, "password is required"));
    return;
  }

  req.body = {
    email: email.toLowerCase().trim(),
    password
  };

  next();
};

export const validatePropertyIdParam = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { propertyId } = req.params;

  if (!isNonEmptyString(propertyId)) {
    next(new HttpError(400, "propertyId parameter is required"));
    return;
  }

  req.params.propertyId = propertyId.trim();
  next();
};

export const validateNumericPropertyIdParam = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { propertyId } = req.params;

  if (!isNonEmptyString(propertyId)) {
    next(new HttpError(400, "propertyId parameter is required"));
    return;
  }

  const parsed = Number(propertyId);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    next(new HttpError(400, "propertyId must be a positive integer"));
    return;
  }

  req.params.propertyId = String(parsed);
  next();
};

export const validateCreatePropertyInput = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { title, city, price, bedrooms, bathrooms, imageUrl } = req.body as {
    title?: unknown;
    city?: unknown;
    price?: unknown;
    bedrooms?: unknown;
    bathrooms?: unknown;
    imageUrl?: unknown;
  };

  if (!isNonEmptyString(title)) {
    next(new HttpError(400, "title is required"));
    return;
  }

  if (!isNonEmptyString(city)) {
    next(new HttpError(400, "city is required"));
    return;
  }

  if (typeof price !== "number" || Number.isNaN(price) || price < 0) {
    next(new HttpError(400, "price must be a non-negative number"));
    return;
  }

  if (!Number.isInteger(bedrooms) || (bedrooms as number) < 0) {
    next(new HttpError(400, "bedrooms must be a non-negative integer"));
    return;
  }

  if (!Number.isInteger(bathrooms) || (bathrooms as number) < 0) {
    next(new HttpError(400, "bathrooms must be a non-negative integer"));
    return;
  }

  req.body = {
    title: title.trim(),
    city: city.trim(),
    price,
    bedrooms,
    bathrooms,
    imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : null
  };

  next();
};

export const validateUpdatePropertyInput = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { title, city, price, bedrooms, bathrooms, imageUrl } = req.body as {
    title?: unknown;
    city?: unknown;
    price?: unknown;
    bedrooms?: unknown;
    bathrooms?: unknown;
    imageUrl?: unknown;
  };

  const body: any = {};

  if (title !== undefined) {
    if (!isNonEmptyString(title)) {
      next(new HttpError(400, "title must be a non-empty string"));
      return;
    }
    body.title = title.trim();
  }

  if (city !== undefined) {
    if (!isNonEmptyString(city)) {
      next(new HttpError(400, "city must be a non-empty string"));
      return;
    }
    body.city = city.trim();
  }

  if (price !== undefined) {
    if (typeof price !== "number" || Number.isNaN(price) || price < 0) {
      next(new HttpError(400, "price must be a non-negative number"));
      return;
    }
    body.price = price;
  }

  if (bedrooms !== undefined) {
    if (!Number.isInteger(bedrooms) || (bedrooms as number) < 0) {
      next(new HttpError(400, "bedrooms must be a non-negative integer"));
      return;
    }
    body.bedrooms = bedrooms;
  }

  if (bathrooms !== undefined) {
    if (!Number.isInteger(bathrooms) || (bathrooms as number) < 0) {
      next(new HttpError(400, "bathrooms must be a non-negative integer"));
      return;
    }
    body.bathrooms = bathrooms;
  }

  if (imageUrl !== undefined) {
    body.imageUrl = typeof imageUrl === "string" ? imageUrl.trim() : null;
  }

  req.body = body;
  next();
};

export const validateUpdateUserInput = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { name, role } = req.body as {
    name?: unknown;
    role?: unknown;
  };

  if (name !== undefined && !isNonEmptyString(name)) {
    next(new HttpError(400, "name must be a non-empty string"));
    return;
  }

  if (role !== undefined && role !== "buyer" && role !== "seller" && role !== "admin") {
    next(new HttpError(400, "role must be one of: buyer, seller, admin"));
    return;
  }

  req.body = {
    ...(name !== undefined && { name: name.trim() }),
    ...(role !== undefined && { role })
  };

  next();
};
