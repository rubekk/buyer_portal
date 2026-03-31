import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AuthenticatedUser } from "../models/user.model";

interface TokenPayload {
  sub: number;
  email: string;
  role: AuthenticatedUser["role"];
}

const isTokenPayload = (payload: unknown): payload is TokenPayload => {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const candidate = payload as Partial<TokenPayload>;

  return (
    typeof candidate.sub === "number" &&
    typeof candidate.email === "string" &&
    (candidate.role === "buyer" || candidate.role === "admin")
  );
};

export const signAccessToken = (user: AuthenticatedUser): string => {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: "1d"
  });
};

export const verifyAccessToken = (token: string): AuthenticatedUser => {
  const payload = jwt.verify(token, env.jwtSecret);

  if (!isTokenPayload(payload)) {
    throw new Error("Invalid token payload");
  }

  return {
    id: payload.sub,
    email: payload.email,
    role: payload.role
  };
};
