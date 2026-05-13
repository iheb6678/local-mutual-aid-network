import { Request, Response } from "express";
import User from "../models/User";
import Mission from "../models/Mission";

export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json({ success: true, data: users });
};
export const updateUserStatus = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true }).select("-password");
  res.json({ success: true, data: user });
};
export const getAllMissions = async (_req: Request, res: Response): Promise<void> => {
  const missions = await Mission.find().populate("requester", "fullName email").populate("selectedVolunteer", "fullName email").sort({ createdAt: -1 });
  res.json({ success: true, data: missions });
};
