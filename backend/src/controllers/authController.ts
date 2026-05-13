import { Request, Response } from "express";
import User, { UserRole } from "../models/User";
import { generateToken } from "../utils/generateToken";
import { AuthRequest } from "../middlewares/authMiddleware";

const safeUser = (user: any) => ({ id: user._id, fullName: user.fullName, email: user.email, role: user.role, city: user.city, phone: user.phone, bio: user.bio, skills: user.skills, isActive: user.isActive });

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { fullName, email, password, role, city, phone, bio, skills } = req.body;
    if (!fullName || !email || !password || !role) { res.status(400).json({ success: false, message: "fullName, email, password and role are required" }); return; }
    if (![UserRole.VOLUNTEER, UserRole.REQUESTER].includes(role)) { res.status(400).json({ success: false, message: "Only volunteer or requester registration is allowed" }); return; }
    const exists = await User.findOne({ email });
    if (exists) { res.status(400).json({ success: false, message: "Email already exists" }); return; }
    const user = await User.create({ fullName, email, password, role, city, phone, bio, skills: skills || [] });
    const token = generateToken({ id: user._id.toString(), role: user.role });
    res.status(201).json({ success: true, data: { user: safeUser(user), token } });
  } catch (error) { res.status(500).json({ success: false, message: "Registration failed", error }); }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) { res.status(401).json({ success: false, message: "Invalid credentials" }); return; }
    if (!user.isActive) { res.status(403).json({ success: false, message: "Account disabled" }); return; }
    const token = generateToken({ id: user._id.toString(), role: user.role });
    res.json({ success: true, data: { user: safeUser(user), token } });
  } catch (error) { res.status(500).json({ success: false, message: "Login failed", error }); }
};

export const profile = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, data: req.user ? safeUser(req.user) : null });
};
