import { Response } from "express";
import Application, { ApplicationStatus } from "../models/Application";
import Mission, { MissionStatus } from "../models/Mission";
import Conversation from "../models/Conversation";
import { AuthRequest } from "../middlewares/authMiddleware";
import { UserRole } from "../models/User";
import { emitConversationCreated } from "../socket";

export const applyToMission = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const mission = await Mission.findById(req.params.missionId);

    if (!mission || mission.status !== MissionStatus.OPEN) {
      res.status(400).json({
        success: false,
        message: "Mission not available",
      });
      return;
    }

    const application = await Application.create({
      mission: mission._id,
      volunteer: req.user!._id,
      message: req.body.message || "I would like to help.",
    });

    res.status(201).json({
      success: true,
      message: "Application sent",
      data: application,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Already applied or invalid request",
      error: error.message,
    });
  }
};

export const getApplications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const query: Record<string, any> = {};

    if (req.user!.role === UserRole.VOLUNTEER) {
      query.volunteer = req.user!._id;
    }

    if (req.query.mission) {
      query.mission = req.query.mission;
    }

    const applications = await Application.find(query)
      .populate("mission")
      .populate("volunteer", "fullName email city phone")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      results: applications.length,
      data: applications,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Server error while fetching applications",
      error: error.message,
    });
  }
};

export const updateApplicationStatus = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { status } = req.body;

    if (!Object.values(ApplicationStatus).includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
      return;
    }

    const application = await Application.findById(req.params.id).populate(
      "mission"
    );

    if (!application) {
      res.status(404).json({
        success: false,
        message: "Application not found",
      });
      return;
    }

    const mission: any = application.mission;

    if (
      req.user!.role !== UserRole.ADMIN &&
      mission.requester.toString() !== req.user!._id.toString()
    ) {
      res.status(403).json({
        success: false,
        message: "Forbidden",
      });
      return;
    }

    application.status = status;
    await application.save();

    if (status === ApplicationStatus.ACCEPTED) {
      const requesterId = mission.requester;
      const volunteerId = application.volunteer;

      await Mission.findByIdAndUpdate(mission._id, {
        status: MissionStatus.ASSIGNED,
        selectedVolunteer: volunteerId,
      });

      await Application.updateMany(
        {
          mission: mission._id,
          _id: { $ne: application._id },
        },
        {
          status: ApplicationStatus.REJECTED,
        }
      );

      // Avoid MongoDB upsert on participants because the same path exists in the query and update.
      let conversation = await Conversation.findOne({
        mission: mission._id,
        participants: {
          $all: [requesterId, volunteerId],
        },
      });

      if (!conversation) {
        conversation = await Conversation.create({
          mission: mission._id,
          participants: [requesterId, volunteerId],
        });
      }

      const populatedConversation = await Conversation.findById(conversation._id)
        .populate("mission", "title city status")
        .populate("participants", "fullName email role");

      emitConversationCreated(
        [requesterId.toString(), volunteerId.toString()],
        populatedConversation
      );
    }

    const updatedApplication = await Application.findById(application._id)
      .populate("mission")
      .populate("volunteer", "fullName email city phone");

    res.json({
      success: true,
      message: "Application updated",
      data: updatedApplication,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Server error while updating application",
      error: error.message,
    });
  }
};
