import { Response } from "express";
import User, { UserRole } from "../models/User";
import Mission, { MissionStatus } from "../models/Mission";
import Application from "../models/Application";
import Conversation from "../models/Conversation";
import { AuthRequest } from "../middlewares/authMiddleware";

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  const common = {
    users: await User.countDocuments(),
    missions: await Mission.countDocuments(),
    openMissions: await Mission.countDocuments({ status: MissionStatus.OPEN }),
    applications: await Application.countDocuments(),
  };
  let personal: Record<string, any> = {};
  if (req.user!.role === UserRole.VOLUNTEER) {
    personal = { myApplications: await Application.countDocuments({ volunteer: req.user!._id }), conversations: await Conversation.countDocuments({ participants: req.user!._id }) };
  } else if (req.user!.role === UserRole.REQUESTER) {
    const myMissions = await Mission.find({ requester: req.user!._id }).select("_id");
    personal = { myMissions: myMissions.length, receivedApplications: await Application.countDocuments({ mission: { $in: myMissions.map(m => m._id) } }), conversations: await Conversation.countDocuments({ participants: req.user!._id }) };
  }
  res.json({ success: true, data: { common, personal } });
};
