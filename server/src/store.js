
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = (storedHash || "").split(":");
  if (!salt || !key) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");

  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createInitialData() {
  const now = new Date().toISOString();

  return {
    users: [
      {
        id: "usr-admin-1",
        name: "Platform Admin",
        email: "admin@blinkmeet.app",
        passwordHash: hashPassword("Admin123!"),
        role: "admin",
        status: "active",
        country: "United States",
        city: "San Francisco",
        avatarColor: "#3b2d7d",
        bio: "BlinkMeet trust & safety administrator.",
        preferences: {
          topic: "Any",
          showOnlineStatus: true,
          allowTypingIndicator: true,
        },
        blockedUsers: [],
        createdAt: now,
      },
      {
        id: "usr-demo-1",
        name: "Alex Rivera",
        email: "alex@blinkmeet.app",
        passwordHash: hashPassword("User123!"),
        role: "user",
        status: "active",
        country: "Canada",
        city: "Toronto",
        avatarColor: "#4f46e5",
        bio: "Always down to chat about tech, music, and travel.",
        preferences: {
          topic: "Technology",
          showOnlineStatus: true,
          allowTypingIndicator: true,
        },
        blockedUsers: [],
        createdAt: now,
      },
      {
        id: "usr-demo-2",
        name: "Maya Lin",
        email: "maya@blinkmeet.app",
        passwordHash: hashPassword("User123!"),
        role: "user",
        status: "active",
        country: "United Kingdom",
        city: "London",
        avatarColor: "#0d9488",
        bio: "Coffee enthusiast & late-night design thinker.",
        preferences: {
          topic: "Any",
          showOnlineStatus: true,
          allowTypingIndicator: true,
        },
        blockedUsers: [],
        createdAt: now,
      },
    ],

    notifications: [
      {
        id: "notif-1",
        userId: "usr-demo-1",
        type: "profile_view",
        title: "Profile Viewed",
        body: "Maya Lin (London, United Kingdom) viewed your profile.",
        link: "/profile-views",
        read: false,
        createdAt: now,
      },
      {
        id: "notif-2",
        userId: "usr-demo-1",
        type: "message",
        title: "New Message",
        body: "Maya Lin sent you a direct message.",
        link: "/messages",
        read: false,
        createdAt: now,
      },
      {
        id: "notif-3",
        userId: "usr-demo-2",
        type: "profile_view",
        title: "Profile Viewed",
        body: "Alex Rivera (Toronto, Canada) viewed your profile.",
        link: "/profile-views",
        read: false,
        createdAt: now,
      },
    ],

    profileViews: [
      {
        id: "view-1",
        viewedUserId: "usr-demo-1",
        viewerId: "usr-demo-2",
        createdAt: now,
      },
      {
        id: "view-2",
        viewedUserId: "usr-demo-2",
        viewerId: "usr-demo-1",
        createdAt: now,
      },
    ],

    directMessages: [
      {
        id: "dm-1",
        senderId: "usr-demo-2",
        recipientId: "usr-demo-1",
        text: "Hey Alex! Saw your profile — would love to chat about tech sometime.",
        read: false,
        createdAt: now,
      },
    ],

    reports: [
      {
        id: "rep-101",
        reporterId: "usr-demo-1",
        reportedUserId: "usr-demo-2",
        reason: "Sample review item (demo)",
        details: "Pre-seeded example report for Admin Dashboard preview.",
        status: "resolved",
        actionTaken: "Reviewed — no violation",
        createdAt: now,
      },
    ],

    contacts: [],
    resetTokens: {},

    // New collection for website-wide activity history
    activities: [],

    settings: {
      maxMessagesPerMinute: 25,
      allowNewRegistrations: true,
      maintenanceMode: false,
      profanityFilterEnabled: true,
    },
  };
}

function loadDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    const seeded = createInitialData();

    // Ensure existing and new collections exist
    parsed.notifications = parsed.notifications || seeded.notifications;
    parsed.profileViews = parsed.profileViews || seeded.profileViews;
    parsed.directMessages = parsed.directMessages || seeded.directMessages;
    parsed.reports = parsed.reports || seeded.reports;
    parsed.contacts = parsed.contacts || [];
    parsed.resetTokens = parsed.resetTokens || {};
    parsed.settings = parsed.settings || seeded.settings;

    // Activity collection for existing databases
    parsed.activities = Array.isArray(parsed.activities)
      ? parsed.activities
      : [];

    parsed.users = (parsed.users || []).map((u) => ({
      country: "",
      city: "",
      ...u,
    }));

    return parsed;
  } catch (error) {
    console.error("Database loading failed:", error);

    const fallback = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), "utf-8");
    return fallback;
  }
}

export const db = loadDb();

export function saveDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

// Record an activity in the database
export function logActivity({
  actorId = null,
  actorName = "System",
  actorEmail = null,
  actorRole = "system",
  action,
  category = "system",
  description = "",
  targetUserId = null,
  targetUserName = null,
  metadata = {},
  ipAddress = null,
  userAgent = null,
  status = "success",
}) {
  if (!action) {
    throw new Error("Activity action is required.");
  }

  if (!Array.isArray(db.activities)) {
    db.activities = [];
  }

  const activity = {
    id: crypto.randomUUID(),
    actorId,
    actorName,
    actorEmail,
    actorRole,
    action,
    category,
    description,
    targetUserId,
    targetUserName,
    metadata,
    ipAddress,
    userAgent,
    status,
    createdAt: new Date().toISOString(),
  };

  // Newest activity first
  db.activities.unshift(activity);

  // Prevent unlimited database growth
  const MAX_ACTIVITIES = 10000;

  if (db.activities.length > MAX_ACTIVITIES) {
    db.activities.length = MAX_ACTIVITIES;
  }

  saveDb();

  return activity;
}

export function sanitizeUser(user) {
  if (!user) return null;

  const { passwordHash, ...safe } = user;
  return safe;
}
