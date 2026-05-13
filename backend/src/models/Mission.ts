import mongoose, { Document, Schema, Types } from "mongoose";

export enum MissionStatus {
  OPEN = "OPEN",
  ASSIGNED = "ASSIGNED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  BLOCKED = "BLOCKED",
}

export enum MissionCategory {
  SHOPPING = "SHOPPING",
  ACCOMPANIMENT = "ACCOMPANIMENT",
  ADMIN_HELP = "ADMIN_HELP",
  TUTORING = "TUTORING",
  SOCIAL_VISIT = "SOCIAL_VISIT",
  TRANSPORT = "TRANSPORT",
  OTHER = "OTHER",
}

export interface IMission extends Document {
  title: string;
  description: string;
  category: MissionCategory;
  city: string;
  address?: string;
  date: Date;
  durationHours: number;
  status: MissionStatus;
  requester: Types.ObjectId;
  selectedVolunteer?: Types.ObjectId;
  isModerated: boolean;
}

const missionSchema = new Schema<IMission>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, enum: Object.values(MissionCategory), required: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    date: { type: Date, required: true },
    durationHours: { type: Number, default: 1 },
    status: { type: String, enum: Object.values(MissionStatus), default: MissionStatus.OPEN },
    requester: { type: Schema.Types.ObjectId, ref: "User", required: true },
    selectedVolunteer: { type: Schema.Types.ObjectId, ref: "User" },
    isModerated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

missionSchema.index({ title: "text", description: "text", city: "text" });
export default mongoose.model<IMission>("Mission", missionSchema);
