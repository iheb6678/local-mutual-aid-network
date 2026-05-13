import mongoose, { Document, Schema, Types } from "mongoose";
export interface IConversation extends Document {
  mission: Types.ObjectId;
  participants: Types.ObjectId[];
}
const conversationSchema = new Schema<IConversation>(
  {
    mission: { type: Schema.Types.ObjectId, ref: "Mission", required: true },
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
  },
  { timestamps: true }
);
export default mongoose.model<IConversation>("Conversation", conversationSchema);
