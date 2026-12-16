
import jwt from "jsonwebtoken";
import { db, logActivity } from "./store.js";

const JWT_SECRET =
  process.env.JWT_SECRET || "blinkmeet-dev-secret-change-in-prod";

/**
 * Safely records authentication and authorization activities.
 * Activity logging should never interrupt the authentication process.
 */
function recordAuthActivity(req, details) {
  try {
    const user = req.user || null;

    logActivity({
      actorId: user?.id || null,
      actorName: user?.name || details.actorName || "Unknown visitor",
      actorEmail: user?.email || details.actorEmail || null,
      actorRole: user?.role || details.actorRole || "guest",

      action: details.action,
      category: details.category || "security",
      description: details.description || "",

      targetUserId: details.targetUserId || null,
      targetUserName: details.targetUserName || null,

      metadata: details.metadata || {},

      ipAddress: req.ip || null,
      userAgent: req.get("user-agent") || null,

      status: details.status || "failed",
    });
  } catch (error) {
    // Do not interrupt authentication if activity logging fails.
    console.error("Authentication activity logging failed:", error.message);
  }
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

/**
 * Checks whether the request has a valid authenticated user.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      error: "Authentication required.",
    });
  }

  try {
    const payload = verifyToken(token);

    const user = db.users.find((u) => u.id === payload.sub);

    if (!user) {
      recordAuthActivity(req, {
        action: "AUTH_ACCOUNT_NOT_FOUND",
        category: "security",
        description: "An authenticated request referenced an account that no longer exists.",
        actorEmail: payload.email || null,
        actorRole: payload.role || "guest",
      });

      return res.status(401).json({
        error: "Account not found.",
      });
    }

    if (user.status === "suspended" || user.status === "banned") {
      recordAuthActivity(req, {
        action: "BLOCKED_ACCOUNT_ACCESS",
        category: "security",
        description: `A ${user.status} account attempted to access a protected resource.`,
        targetUserId: user.id,
        targetUserName: user.name,
        status: "blocked",
      });

      return res.status(403).json({
        error: `Your account is currently ${user.status}.`,
      });
    }

    req.user = user;

    next();
  } catch (error) {
    recordAuthActivity(req, {
      action: "INVALID_AUTH_TOKEN",
      category: "security",
      description: "A request was rejected because its authentication token was invalid or expired.",
      status: "failed",
    });

    return res.status(401).json({
      error: "Invalid or expired session token.",
    });
  }
}

/**
 * Allows access only to administrator accounts.
 */
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    recordAuthActivity(req, {
      action: "ADMIN_ACCESS_DENIED",
      category: "security",
      description: "A non-administrator attempted to access an administrator resource.",
      status: "blocked",
    });

    return res.status(403).json({
      error: "Administrator access required.",
    });
  }

  next();
}

/**
 * Allows access only to standard user accounts.
 */
export function requireUserOnly(req, res, next) {
  if (!req.user || req.user.role === "admin") {
    recordAuthActivity(req, {
      action: "USER_PANEL_ACCESS_DENIED",
      category: "security",
      description: "An account without standard user permissions attempted to access a user-only resource.",
      status: "blocked",
    });

    return res.status(403).json({
      error:
        "User panel access is restricted to standard user accounts.",
    });
  }

  next();
}
