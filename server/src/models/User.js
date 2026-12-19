
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    friendCode: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // Google account identifier
    googleId: {
      type: String,
      default: undefined,
      select: false,
    },

    // Authentication provider
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    // Optional because Google users may not have a password
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    role: {
      type: String,
      enum: ["admin", "user", "manager"],
      default: "user",
    },

    status: {
      type: String,
      enum: ["active", "suspended", "banned", "deleted"],
      default: "active",
    },

    isDemo: {
      type: Boolean,
      default: false,
    },

    country: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      default: "",
    },

    avatarColor: {
      type: String,
      default: "#4f46e5",
    },

    bio: {
      type: String,
      default: "",
    },

    preferences: {
      topic: {
        type: String,
        default: "Any",
      },
      showOnlineStatus: {
        type: Boolean,
        default: true,
      },
      allowTypingIndicator: {
        type: Boolean,
        default: true,
      },
    },

    blockedUsers: {
      type: [String],
      default: [],
    },

    avatar: {
      type: String,
      default: "",
    },

    avatarUrl: {
      type: String,
      default: "",
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "users",
    strict: false,
    versionKey: false,
  }
);

// Unique Google ID only when one exists.
userSchema.index(
  { googleId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      googleId: { $type: "string" },
    },
  }
);

const User =
  mongoose.models.User || mongoose.model("User", userSchema);

export default User;
