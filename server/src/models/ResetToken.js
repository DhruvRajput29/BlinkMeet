
import mongoose from "mongoose";

const resetTokenSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    code: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "resetTokens", strict: false, versionKey: false }
);

export default mongoose.models.ResetToken ||
  mongoose.model("ResetToken", resetTokenSchema);
