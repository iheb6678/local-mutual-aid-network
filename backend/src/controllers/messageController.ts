import { Response } from "express";
import mongoose from "mongoose";
import Conversation from "../models/Conversation";
import Message from "../models/Message";
import { AuthRequest } from "../middlewares/authMiddleware";
import { emitMessageToConversation } from "../socket";

const saveMessageWithOptionalTransaction = async (conversationId: string, senderId: string, content: string) => {
  const createMessage = async (session?: mongoose.ClientSession) => {
    const created = await Message.create(
      [{ conversation: conversationId, sender: senderId, content }],
      session ? { session } : undefined
    );

    await Conversation.findByIdAndUpdate(
      conversationId,
      { updatedAt: new Date() },
      session ? { session } : undefined
    );

    return created[0];
  };

  const session = await mongoose.startSession();

  try {
    let message;

    await session.withTransaction(async () => {
      message = await createMessage(session);
    });

    return message!;
  } catch (error: any) {
    if (String(error?.message || "").includes("Transaction numbers") || String(error?.message || "").includes("replica set")) {
      return createMessage();
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

export const getConversations = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const conversations = await Conversation.find({ participants: req.user!._id })
    .populate("mission", "title city status")
    .populate("participants", "fullName email role")
    .sort({ updatedAt: -1 });

  res.json({ success: true, data: conversations });
};

export const getMessages = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const conversation = await Conversation.findById(req.params.conversationId);

  if (
    !conversation ||
    !conversation.participants.some((p) => p.toString() === req.user!._id.toString())
  ) {
    res.status(403).json({ success: false, message: "Forbidden" });
    return;
  }

  const messages = await Message.find({ conversation: conversation._id })
    .populate("sender", "fullName role")
    .sort({ createdAt: 1 });

  await Message.updateMany(
    { conversation: conversation._id, sender: { $ne: req.user!._id } },
    { isRead: true }
  );

  res.json({ success: true, data: messages });
};

export const sendMessage = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const content = String(req.body.content || "").trim();

  if (!content) {
    res.status(400).json({ success: false, message: "Message content is required" });
    return;
  }

  const conversation = await Conversation.findById(req.params.conversationId);

  if (
    !conversation ||
    !conversation.participants.some((p) => p.toString() === req.user!._id.toString())
  ) {
    res.status(403).json({ success: false, message: "Forbidden" });
    return;
  }

  const message = await saveMessageWithOptionalTransaction(
    conversation._id.toString(),
    req.user!._id.toString(),
    content
  );

  const populatedMessage = await message.populate("sender", "fullName role");

  emitMessageToConversation(conversation._id.toString(), populatedMessage);

  res.status(201).json({ success: true, data: populatedMessage });
};
