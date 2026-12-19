
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    actorId: { type: String, default: null },
    actorName: { type: String, default: "System" },
    actorEmail: { type: String, default: null },
    actorRole: { type: String, default: "system" },
    action: { type: String, required: true },
    category: { type: String, default: "system" },
    description: { type: String, default: "" },
    targetUserId: { type: String, default: null },
    targetUserName: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: null },
    userAgent: { type: String, default: null },
    status: { type: String, default: "success" },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "activities", strict: false, versionKey: false }
);

export default mongoose.models.Activity ||
  mongoose.model("Activity", activitySchema);
