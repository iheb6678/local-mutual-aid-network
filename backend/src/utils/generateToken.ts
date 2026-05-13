import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { UserRole } from "../models/User";

export const generateToken = (payload: { id: string; role: UserRole }): string => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) throw new Error("JWT_SECRET is not defined");
  const options: SignOptions = { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"] };
  return jwt.sign(payload, jwtSecret as Secret, options);
};
