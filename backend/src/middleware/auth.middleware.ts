import { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { HttpError } from "../utils/http-error";

export const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new HttpError(401, "Missing or invalid authorization header"));
    return;
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (_error: unknown) {
    next(new HttpError(401, "Invalid or expired token"));
  }
};
