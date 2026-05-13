import mongoose, { Document, Schema, Types } from "mongoose";

export enum ApplicationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
}

export interface IApplication extends Document {
  mission: Types.ObjectId;
  volunteer: Types.ObjectId;
  message: string;
  status: ApplicationStatus;
}

const applicationSchema = new Schema<IApplication>(
  {
    mission: { type: Schema.Types.ObjectId, ref: "Mission", required: true },
    volunteer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: Object.values(ApplicationStatus), default: ApplicationStatus.PENDING },
  },
  { timestamps: true }
);
applicationSchema.index({ mission: 1, volunteer: 1 }, { unique: true });
export default mongoose.model<IApplication>("Application", applicationSchema);
