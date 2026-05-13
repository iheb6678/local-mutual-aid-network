import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User, { IUser, UserRole } from "../models/User";

interface JwtPayload { id: string; role: UserRole; }
export interface AuthRequest extends Request { user?: IUser; }

export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.split(" ")[1] : undefined;
    if (!token) { res.status(401).json({ success: false, message: "No token provided" }); return; }
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
    const user = await User.findById(decoded.id).select("-password");
    if (!user || !user.isActive) { res.status(401).json({ success: false, message: "User inactive or not found" }); return; }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};
