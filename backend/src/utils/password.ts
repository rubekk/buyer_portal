import bcrypt from "bcryptjs";
import { env } from "../config/env";

export const hashPassword = async (rawPassword: string): Promise<string> => {
  return bcrypt.hash(rawPassword, env.bcryptSaltRounds);
};

export const comparePassword = async (
  rawPassword: string,
  passwordHash: string
): Promise<boolean> => {
  return bcrypt.compare(rawPassword, passwordHash);
};
