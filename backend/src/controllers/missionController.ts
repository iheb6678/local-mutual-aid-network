import { Response } from "express";
import Mission, { MissionStatus } from "../models/Mission";
import { AuthRequest } from "../middlewares/authMiddleware";
import { UserRole } from "../models/User";

export const getMissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { search, city, category, status = "OPEN", mine } = req.query;
    const query: Record<string, any> = {};
    if (status !== "ALL") query.status = status;
    if (city) query.city = { $regex: String(city), $options: "i" };
    if (category) query.category = category;
    if (search) query.$text = { $search: String(search) };
    if (mine === "true" && req.user?.role === UserRole.REQUESTER) query.requester = req.user._id;
    const missions = await Mission.find(query).populate("requester", "fullName email city").populate("selectedVolunteer", "fullName email city").sort({ createdAt: -1 });
    res.json({ success: true, results: missions.length, data: missions });
  } catch (error) { res.status(500).json({ success: false, message: "Could not fetch missions", error }); }
};

export const createMission = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const mission = await Mission.create({ ...req.body, requester: req.user!._id });
    res.status(201).json({ success: true, message: "Mission published", data: mission });
  } catch (error) { res.status(500).json({ success: false, message: "Could not create mission", error }); }
};

export const getMission = async (req: AuthRequest, res: Response): Promise<void> => {
  const mission = await Mission.findById(req.params.id).populate("requester", "fullName email city phone").populate("selectedVolunteer", "fullName email city phone");
  if (!mission) { res.status(404).json({ success: false, message: "Mission not found" }); return; }
  res.json({ success: true, data: mission });
};

export const updateMission = async (req: AuthRequest, res: Response): Promise<void> => {
  const mission = await Mission.findById(req.params.id);
  if (!mission) { res.status(404).json({ success: false, message: "Mission not found" }); return; }
  if (req.user!.role !== UserRole.ADMIN && mission.requester.toString() !== req.user!._id.toString()) { res.status(403).json({ success: false, message: "Forbidden" }); return; }
  Object.assign(mission, req.body);
  await mission.save();
  res.json({ success: true, message: "Mission updated", data: mission });
};

export const deleteMission = async (req: AuthRequest, res: Response): Promise<void> => {
  const mission = await Mission.findById(req.params.id);
  if (!mission) { res.status(404).json({ success: false, message: "Mission not found" }); return; }
  if (req.user!.role !== UserRole.ADMIN && mission.requester.toString() !== req.user!._id.toString()) { res.status(403).json({ success: false, message: "Forbidden" }); return; }
  await mission.deleteOne();
  res.json({ success: true, message: "Mission deleted" });
};

export const moderateMission = async (req: AuthRequest, res: Response): Promise<void> => {
  const mission = await Mission.findById(req.params.id);
  if (!mission) { res.status(404).json({ success: false, message: "Mission not found" }); return; }
  mission.isModerated = true;
  mission.status = req.body.status || MissionStatus.BLOCKED;
  await mission.save();
  res.json({ success: true, message: "Mission moderated", data: mission });
};
