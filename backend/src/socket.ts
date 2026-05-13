import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Conversation from "./models/Conversation";
import Message from "./models/Message";

interface SocketUserPayload {
  id: string;
  role: string;
}

interface AuthenticatedSocket extends Socket {
  user?: SocketUserPayload;
}

let ioInstance: Server | null = null;

export const getIO = (): Server => {
  if (!ioInstance) {
    throw new Error("Socket.IO has not been initialized");
  }

  return ioInstance;
};

const userRoom = (userId: string) => `user:${userId}`;
const conversationRoom = (conversationId: string) => `conversation:${conversationId}`;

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
    // Transactions require MongoDB replica set. If the developer runs a standalone
    // MongoDB, fallback keeps the MVP usable. For the challenge, use docker-compose.yml.
    if (String(error?.message || "").includes("Transaction numbers") || String(error?.message || "").includes("replica set")) {
      return createMessage();
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

export const initializeSocket = (httpServer: any): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
      credentials: true,
    },
  });

  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.toString().replace("Bearer ", "");

      if (!token) {
        return next(new Error("Socket authentication token missing"));
      }

      const secret = process.env.JWT_SECRET;

      if (!secret) {
        return next(new Error("JWT_SECRET is not defined"));
      }

      socket.user = jwt.verify(token, secret) as SocketUserPayload;
      next();
    } catch {
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", async (socket: AuthenticatedSocket) => {
    const userId = socket.user!.id;

    socket.join(userRoom(userId));

    const conversations = await Conversation.find({ participants: userId }).select("_id");
    conversations.forEach((conversation) => {
      socket.join(conversationRoom(conversation._id.toString()));
    });

    socket.emit("socket:connected", { userId });

    socket.on("conversation:join", async (conversationId: string) => {
      const conversation = await Conversation.findById(conversationId);

      if (!conversation || !conversation.participants.some((p) => p.toString() === userId)) {
        socket.emit("socket:error", { message: "Forbidden conversation" });
        return;
      }

      socket.join(conversationRoom(conversationId));
    });

    socket.on("message:send", async (payload: { conversationId: string; content: string }, callback?: Function) => {
      try {
        const content = payload.content?.trim();

        if (!content) {
          callback?.({ success: false, message: "Message content is required" });
          return;
        }

        const conversation = await Conversation.findById(payload.conversationId);

        if (!conversation || !conversation.participants.some((p) => p.toString() === userId)) {
          callback?.({ success: false, message: "Forbidden conversation" });
          return;
        }

        const message = await saveMessageWithOptionalTransaction(payload.conversationId, userId, content);
        const populatedMessage = await message.populate("sender", "fullName role");

        io.to(conversationRoom(payload.conversationId)).emit("message:new", populatedMessage);
        io.to(conversationRoom(payload.conversationId)).emit("conversation:updated", {
          conversationId: payload.conversationId,
          lastMessage: populatedMessage,
        });

        callback?.({ success: true, data: populatedMessage });
      } catch (error: any) {
        callback?.({ success: false, message: error.message || "Could not send message" });
      }
    });
  });

  ioInstance = io;
  return io;
};

export const emitConversationCreated = (participantIds: string[], conversation: any) => {
  if (!ioInstance) return;

  participantIds.forEach((participantId) => {
    ioInstance!.to(userRoom(participantId)).emit("conversation:created", conversation);
  });
};

export const emitMessageToConversation = (conversationId: string, message: any) => {
  if (!ioInstance) return;

  ioInstance.to(conversationRoom(conversationId)).emit("message:new", message);
};
