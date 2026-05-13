import express from "express";
import { getConversations, getMessages, sendMessage } from "../controllers/messageController";
import { protect } from "../middlewares/authMiddleware";
const router = express.Router();
router.use(protect);
router.get("/conversations", getConversations);
router.get("/conversations/:conversationId/messages", getMessages);
router.post("/conversations/:conversationId/messages", sendMessage);
export default router;
