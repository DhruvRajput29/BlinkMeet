
import express from "express";
import crypto from "crypto";
import {
  db,
  hashPassword,
  saveDb,
  sanitizeUser,
  verifyPassword,
  logActivity,
} from "./store.js";
import {
  requireAdmin,
  requireAuth,
  requireUserOnly,
  signToken,
} from "./auth.js";
import { runtimeState } from "./socket.js";

export function createRouter() {
  const router = express.Router();

  // ==================== Activity Logger ====================
  const recordActivity = (req, details) => {
    const user = req.user || null;

    return logActivity({
      actorId: user?.id || details.actorId || null,
      actorName: user?.name || details.actorName || "Unknown visitor",
      actorEmail: user?.email || details.actorEmail || null,
      actorRole: user?.role || details.actorRole || "guest",

      action: details.action,
      category: details.category || "system",
      description: details.description || "",

      targetUserId: details.targetUserId || null,
      targetUserName: details.targetUserName || null,

      metadata: details.metadata || {},
      ipAddress: req.ip || null,
      userAgent: req.get("user-agent") || null,
      status: details.status || "success",
    });
  };

  // ==================== Health ====================
  router.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      onlineUsers: runtimeState.onlineUsers.size,
      activeRooms: runtimeState.activeRooms.size,
    });
  });

  // ==================== Authentication ====================

  router.post("/auth/register", (req, res) => {
    if (!db.settings.allowNewRegistrations) {
      return res.status(403).json({
        error: "New registrations are temporarily paused.",
      });
    }

    const { name, email, password, country, city } = req.body || {};

    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanCountry = String(country || "").trim();
    const cleanCity = String(city || "").trim();

    if (cleanName.length < 2) {
      return res.status(400).json({
        error: "Display name must be at least 2 characters.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        error: "Please provide a valid email address.",
      });
    }

    if (String(password || "").length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters.",
      });
    }

    if (!cleanCountry) {
      return res.status(400).json({
        error: "Please enter your country.",
      });
    }

    if (!cleanCity) {
      return res.status(400).json({
        error: "Please enter your city.",
      });
    }

    if (db.users.some((u) => u.email === cleanEmail)) {
      return res.status(409).json({
        error: "An account with that email already exists.",
      });
    }

    const palette = [
      "#3b2d7d",
      "#4f46e5",
      "#0d9488",
      "#2563eb",
      "#7c3aed",
    ];

    const newUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      role: "user",
      status: "active",
      country: cleanCountry.slice(0, 80),
      city: cleanCity.slice(0, 80),
      avatarColor: palette[Math.floor(Math.random() * palette.length)],
      bio: "",
      preferences: {
        topic: "Any",
        showOnlineStatus: true,
        allowTypingIndicator: true,
      },
      blockedUsers: [],
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);

    db.notifications.unshift({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      userId: newUser.id,
      type: "system",
      title: "Welcome to BlinkMeet",
      body: "Your account is ready. Jump into Random Chat or update your profile!",
      link: "/random-chat",
      read: false,
      createdAt: new Date().toISOString(),
    });

    saveDb();

    recordActivity(req, {
      actorId: newUser.id,
      actorName: newUser.name,
      actorEmail: newUser.email,
      actorRole: newUser.role,
      action: "USER_REGISTERED",
      category: "authentication",
      description: `${newUser.name} created a BlinkMeet account.`,
      targetUserId: newUser.id,
      targetUserName: newUser.name,
      metadata: {
        registrationMethod: "email",
      },
    });

    const token = signToken(newUser);

    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
    });
  });

  router.post("/auth/login", (req, res) => {
    const { email, password, adminOnly } = req.body || {};

    const cleanEmail = String(email || "").trim().toLowerCase();
    const user = db.users.find((u) => u.email === cleanEmail);

    if (!user || !verifyPassword(String(password || ""), user.passwordHash)) {
      recordActivity(req, {
        action: "LOGIN_FAILED",
        category: "authentication",
        description: "A login attempt failed.",
        actorName: "Unknown visitor",
        actorEmail: cleanEmail || null,
        actorRole: "guest",
        status: "failed",
      });

      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    if (adminOnly && user.role !== "admin") {
      recordActivity(req, {
        actorId: user.id,
        actorName: user.name,
        actorEmail: user.email,
        actorRole: user.role,
        action: "ADMIN_LOGIN_DENIED",
        category: "authentication",
        description: "A non-admin account attempted to access the admin portal.",
        status: "failed",
      });

      return res.status(403).json({
        error: "This portal is restricted to administrators.",
      });
    }

    if (user.status !== "active") {
      recordActivity(req, {
        actorId: user.id,
        actorName: user.name,
        actorEmail: user.email,
        actorRole: user.role,
        action: "LOGIN_BLOCKED",
        category: "authentication",
        description: `Login was blocked because the account is ${user.status}.`,
        status: "failed",
        metadata: {
          accountStatus: user.status,
        },
      });

      return res.status(403).json({
        error: `Account is ${user.status}. Contact support.`,
      });
    }

    const token = signToken(user);

    recordActivity(req, {
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      actorRole: user.role,
      action: "USER_LOGIN",
      category: "authentication",
      description: `${user.name} logged in.`,
    });

    res.json({
      token,
      user: sanitizeUser(user),
    });
  });

  router.post("/auth/forgot-password", (req, res) => {
    const cleanEmail = String(req.body?.email || "").trim().toLowerCase();
    const user = db.users.find((u) => u.email === cleanEmail);

    if (!user) {
      return res.json({
        message:
          "If an account exists for that email, a reset code has been generated.",
      });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));

    db.resetTokens[cleanEmail] = {
      code,
      expiresAt: Date.now() + 15 * 60_000,
    };

    saveDb();

    recordActivity(req, {
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      actorRole: user.role,
      action: "PASSWORD_RESET_REQUESTED",
      category: "authentication",
      description: "A password reset code was requested.",
    });

    res.json({
      message: "Reset code generated for prototype verification.",
      demoResetCode: code,
    });
  });

  router.post("/auth/reset-password", (req, res) => {
    const { email, code, newPassword } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();

    const record = db.resetTokens[cleanEmail];

    if (
      !record ||
      record.code !== String(code || "") ||
      record.expiresAt < Date.now()
    ) {
      return res.status(400).json({
        error: "Invalid or expired reset code.",
      });
    }

    if (String(newPassword || "").length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters.",
      });
    }

    const user = db.users.find((u) => u.email === cleanEmail);

    if (!user) {
      return res.status(404).json({
        error: "Account not found.",
      });
    }

    user.passwordHash = hashPassword(newPassword);
    delete db.resetTokens[cleanEmail];

    saveDb();

    recordActivity(req, {
      actorId: user.id,
      actorName: user.name,
      actorEmail: user.email,
      actorRole: user.role,
      action: "PASSWORD_RESET_COMPLETED",
      category: "authentication",
      description: "The account password was reset successfully.",
    });

    res.json({
      message: "Password updated successfully. You can now log in.",
    });
  });

  router.get("/auth/me", requireAuth, (req, res) => {
    res.json({
      user: sanitizeUser(req.user),
    });
  });

  // ==================== User Profile & Settings ====================

  router.patch("/users/profile", requireAuth, requireUserOnly, (req, res) => {
    const { name, bio, country, city, avatarColor, preferences } =
      req.body || {};

    const previousName = req.user.name;

    if (typeof name === "string" && name.trim().length >= 2) {
      req.user.name = name.trim().slice(0, 50);
    }

    if (typeof bio === "string") {
      req.user.bio = bio.trim().slice(0, 240);
    }

    if (typeof country === "string") {
      req.user.country = country.trim().slice(0, 80);
    }

    if (typeof city === "string") {
      req.user.city = city.trim().slice(0, 80);
    }

    if (
      typeof avatarColor === "string" &&
      /^#[0-9a-fA-F]{6}$/.test(avatarColor)
    ) {
      req.user.avatarColor = avatarColor;
    }

    if (preferences && typeof preferences === "object") {
      req.user.preferences = {
        ...req.user.preferences,
        ...preferences,
      };
    }

    saveDb();

    recordActivity(req, {
      action: "PROFILE_UPDATED",
      category: "profile",
      description: `${req.user.name} updated their profile.`,
      metadata: {
        nameChanged: previousName !== req.user.name,
      },
    });

    res.json({
      user: sanitizeUser(req.user),
    });
  });

  router.patch("/users/password", requireAuth, requireUserOnly, (req, res) => {
    const { currentPassword, newPassword } = req.body || {};

    if (
      !verifyPassword(
        String(currentPassword || ""),
        req.user.passwordHash
      )
    ) {
      return res.status(400).json({
        error: "Current password is incorrect.",
      });
    }

    if (String(newPassword || "").length < 6) {
      return res.status(400).json({
        error: "New password must be at least 6 characters.",
      });
    }

    req.user.passwordHash = hashPassword(newPassword);

    saveDb();

    recordActivity(req, {
      action: "PASSWORD_CHANGED",
      category: "authentication",
      description: "The user changed their account password.",
    });

    res.json({
      message: "Password updated successfully.",
    });
  });

  // ==================== Blocking ====================

  router.get("/users/blocked", requireAuth, requireUserOnly, (req, res) => {
    const blocked = (req.user.blockedUsers || [])
      .map((id) => db.users.find((u) => u.id === id))
      .filter(Boolean)
      .map((u) => ({
        id: u.id,
        name: u.name,
        avatarColor: u.avatarColor,
      }));

    res.json({ blocked });
  });

  router.post("/users/block", requireAuth, requireUserOnly, (req, res) => {
    const targetId = req.body?.targetUserId;

    if (
      !targetId ||
      targetId === req.user.id ||
      targetId === "blinkbot"
    ) {
      return res.status(400).json({
        error: "Invalid user to block.",
      });
    }

    const target = db.users.find((u) => u.id === targetId);

    if (!target || target.role === "admin") {
      return res.status(404).json({
        error: "User not found.",
      });
    }

    if (!req.user.blockedUsers.includes(targetId)) {
      req.user.blockedUsers.push(targetId);
      saveDb();

      recordActivity(req, {
        action: "USER_BLOCKED",
        category: "safety",
        description: `${req.user.name} blocked ${target.name}.`,
        targetUserId: target.id,
        targetUserName: target.name,
      });
    }

    res.json({
      user: sanitizeUser(req.user),
    });
  });

  router.delete(
    "/users/block/:targetId",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      const targetId = req.params.targetId;
      const wasBlocked = (req.user.blockedUsers || []).includes(targetId);
      const target = db.users.find((u) => u.id === targetId);

      req.user.blockedUsers = (req.user.blockedUsers || []).filter(
        (id) => id !== targetId
      );

      saveDb();

      if (wasBlocked) {
        recordActivity(req, {
          action: "USER_UNBLOCKED",
          category: "safety",
          description: `A user was unblocked by ${req.user.name}.`,
          targetUserId: targetId,
          targetUserName: target?.name || "Unknown user",
        });
      }

      res.json({
        user: sanitizeUser(req.user),
      });
    }
  );

  router.delete(
    "/users/account",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      if (req.user.role === "admin") {
        return res.status(400).json({
          error: "Primary admin account cannot be deleted here.",
        });
      }

      const deletedUser = {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      };

      // Record the event before deleting the account.
      recordActivity(req, {
        action: "ACCOUNT_DELETED",
        category: "account",
        description: `${deletedUser.name} deleted their account.`,
        targetUserId: deletedUser.id,
        targetUserName: deletedUser.name,
      });

      db.users = db.users.filter((u) => u.id !== req.user.id);

      saveDb();

      res.json({
        message: "Account deleted.",
      });
    }
  );

  // ==================== User Directory ====================

  router.get(
    "/users/directory",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      const list = db.users
        .filter(
          (u) =>
            u.id !== req.user.id &&
            u.role !== "admin" &&
            u.status === "active"
        )
        .map((u) => ({
          id: u.id,
          name: u.name,
          country: u.country || "",
          city: u.city || "",
          bio: u.bio || "",
          avatarColor: u.avatarColor,
          topic: u.preferences?.topic || "Any",
          online: runtimeState.onlineUsers.has(u.id),
        }));

      res.json({ users: list });
    }
  );

  // ==================== Notifications ====================

  router.get(
    "/notifications",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      const items = (db.notifications || []).filter(
        (n) => n.userId === req.user.id
      );

      res.json({
        notifications: items,
        unreadCount: items.filter((n) => !n.read).length,
      });
    }
  );

  router.patch(
    "/notifications/read-all",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      let updatedCount = 0;

      for (const notification of db.notifications || []) {
        if (notification.userId === req.user.id && !notification.read) {
          notification.read = true;
          updatedCount += 1;
        }
      }

      saveDb();

      if (updatedCount > 0) {
        recordActivity(req, {
          action: "NOTIFICATIONS_MARKED_READ",
          category: "notifications",
          description: `${req.user.name} marked notifications as read.`,
          metadata: {
            updatedCount,
          },
        });
      }

      res.json({ ok: true });
    }
  );

  // ==================== Profile Views ====================

  router.get(
    "/profile-views",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      const views = (db.profileViews || [])
        .filter((v) => v.viewedUserId === req.user.id)
        .map((v) => {
          const viewer = db.users.find((u) => u.id === v.viewerId);

          if (!viewer) return null;

          return {
            id: v.id,
            createdAt: v.createdAt,
            viewer: {
              id: viewer.id,
              name: viewer.name,
              country: viewer.country || "",
              city: viewer.city || "",
              bio: viewer.bio || "",
              avatarColor: viewer.avatarColor,
              online: runtimeState.onlineUsers.has(viewer.id),
            },
          };
        })
        .filter(Boolean);

      res.json({ views });
    }
  );

  router.post(
    "/profile-views/:targetId",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      const target = db.users.find(
        (u) => u.id === req.params.targetId && u.role !== "admin"
      );

      if (!target || target.id === req.user.id) {
        return res.status(400).json({
          error: "Invalid profile target.",
        });
      }

      const existingRecent = (db.profileViews || []).find(
        (v) =>
          v.viewedUserId === target.id &&
          v.viewerId === req.user.id
      );

      const now = new Date().toISOString();

      if (existingRecent) {
        existingRecent.createdAt = now;
      } else {
        db.profileViews.unshift({
          id: `view-${crypto.randomUUID().slice(0, 8)}`,
          viewedUserId: target.id,
          viewerId: req.user.id,
          createdAt: now,
        });
      }

      const loc = [req.user.city, req.user.country]
        .filter(Boolean)
        .join(", ");

      db.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        userId: target.id,
        type: "profile_view",
        title: "Profile Viewed",
        body: `${req.user.name}${loc ? ` (${loc})` : ""} viewed your profile.`,
        link: "/profile-views",
        read: false,
        createdAt: now,
      });

      saveDb();

      recordActivity(req, {
        action: "PROFILE_VIEWED",
        category: "profile",
        description: `${req.user.name} viewed ${target.name}'s profile.`,
        targetUserId: target.id,
        targetUserName: target.name,
      });

      res.json({ ok: true });
    }
  );

  // ==================== Direct Messages ====================

  router.get("/messages", requireAuth, requireUserOnly, (req, res) => {
    const myId = req.user.id;

    const allMine = (db.directMessages || []).filter(
      (m) => m.senderId === myId || m.recipientId === myId
    );

    const peers = db.users
      .filter(
        (u) =>
          u.id !== myId &&
          u.role !== "admin" &&
          u.status === "active"
      )
      .map((u) => {
        const thread = allMine.filter(
          (m) => m.senderId === u.id || m.recipientId === u.id
        );

        const lastMsg = thread[thread.length - 1] || null;

        const unread = thread.filter(
          (m) => m.recipientId === myId && !m.read
        ).length;

        return {
          id: u.id,
          name: u.name,
          country: u.country || "",
          city: u.city || "",
          avatarColor: u.avatarColor,
          online: runtimeState.onlineUsers.has(u.id),
          lastMessage: lastMsg,
          unreadCount: unread,
        };
      });

    const unreadTotal = allMine.filter(
      (m) => m.recipientId === myId && !m.read
    ).length;

    res.json({
      peers,
      messages: allMine,
      unreadTotal,
    });
  });

  router.post("/messages", requireAuth, requireUserOnly, (req, res) => {
    const { recipientId, text } = req.body || {};

    const cleanText = String(text || "").trim().slice(0, 1000);

    if (!recipientId || !cleanText) {
      return res.status(400).json({
        error: "Recipient and message text are required.",
      });
    }

    const recipient = db.users.find(
      (u) =>
        u.id === recipientId &&
        u.role !== "admin" &&
        u.status === "active"
    );

    if (!recipient) {
      return res.status(404).json({
        error: "Recipient not found.",
      });
    }

    const msg = {
      id: `dm-${crypto.randomUUID().slice(0, 8)}`,
      senderId: req.user.id,
      recipientId,
      text: cleanText,
      read: false,
      createdAt: new Date().toISOString(),
    };

    db.directMessages.push(msg);

    db.notifications.unshift({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      userId: recipientId,
      type: "message",
      title: "New Message",
      body: `${req.user.name}: ${cleanText.slice(0, 60)}`,
      link: "/messages",
      read: false,
      createdAt: msg.createdAt,
    });

    saveDb();

    // Do not store private message contents in activity logs.
    recordActivity(req, {
      action: "MESSAGE_SENT",
      category: "messages",
      description: `${req.user.name} sent a direct message to ${recipient.name}.`,
      targetUserId: recipient.id,
      targetUserName: recipient.name,
      metadata: {
        messageId: msg.id,
      },
    });

    res.status(201).json({
      message: msg,
    });
  });

  router.patch(
    "/messages/read/:peerId",
    requireAuth,
    requireUserOnly,
    (req, res) => {
      let updatedCount = 0;

      for (const message of db.directMessages || []) {
        if (
          message.recipientId === req.user.id &&
          message.senderId === req.params.peerId &&
          !message.read
        ) {
          message.read = true;
          updatedCount += 1;
        }
      }

      saveDb();

      if (updatedCount > 0) {
        const peer = db.users.find(
          (u) => u.id === req.params.peerId
        );

        recordActivity(req, {
          action: "MESSAGES_READ",
          category: "messages",
          description: `${req.user.name} read messages from ${peer?.name || "another user"}.`,
          targetUserId: peer?.id || req.params.peerId,
          targetUserName: peer?.name || "Unknown user",
          metadata: {
            messagesRead: updatedCount,
          },
        });
      }

      res.json({ ok: true });
    }
  );

  // ==================== Safety Reports ====================

  router.post("/reports", requireAuth, requireUserOnly, (req, res) => {
    const { reportedUserId, reason, details } = req.body || {};

    if (!reportedUserId || !reason) {
      return res.status(400).json({
        error: "Reported user and reason are required.",
      });
    }

    const reportedUser = db.users.find(
      (u) => u.id === reportedUserId && u.role !== "admin"
    );

    if (!reportedUser || reportedUser.id === req.user.id) {
      return res.status(400).json({
        error: "Invalid reported user.",
      });
    }

    const report = {
      id: `rep-${crypto.randomUUID().slice(0, 6)}`,
      reporterId: req.user.id,
      reportedUserId,
      reason: String(reason).slice(0, 120),
      details: String(details || "").slice(0, 500),
      status: "open",
      actionTaken: null,
      createdAt: new Date().toISOString(),
    };

    db.reports.unshift(report);

    saveDb();

    recordActivity(req, {
      action: "USER_REPORTED",
      category: "safety",
      description: `${req.user.name} submitted a report about ${reportedUser.name}.`,
      targetUserId: reportedUser.id,
      targetUserName: reportedUser.name,
      metadata: {
        reportId: report.id,
        reason: report.reason,
      },
    });

    res.status(201).json({ report });
  });

  // ==================== Contact ====================

  router.post("/contact", (req, res) => {
    const { name, email, subject, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({
        error: "Name, email, and message are required.",
      });
    }

    const entry = {
      id: `msg-${crypto.randomUUID().slice(0, 6)}`,
      name: String(name).slice(0, 80),
      email: String(email).slice(0, 120),
      subject: String(subject || "General Inquiry").slice(0, 120),
      message: String(message).slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    db.contacts.unshift(entry);

    saveDb();

    recordActivity(req, {
      action: "CONTACT_SUBMITTED",
      category: "support",
      description: `${entry.name} submitted a contact inquiry.`,
      actorName: entry.name,
      actorEmail: entry.email,
      actorRole: "visitor",
      metadata: {
        contactId: entry.id,
        subject: entry.subject,
      },
    });

    res.status(201).json({
      message: "Thank you! Your inquiry has been received.",
      id: entry.id,
    });
  });

  // ==================== Admin Overview ====================

  router.get(
    "/admin/overview",
    requireAuth,
    requireAdmin,
    (_req, res) => {
      const openReports = db.reports.filter(
        (r) => r.status === "open"
      ).length;

      res.json({
        stats: {
          registeredUsers: db.users.length,
          activeAccounts: db.users.filter(
            (u) => u.status === "active"
          ).length,
          onlineUsers: runtimeState.onlineUsers.size,
          activeConversations: runtimeState.activeRooms.size,
          waitingInQueue: runtimeState.waitingQueue.length,
          openReports,
        },
        settings: db.settings,
        activeRooms: Array.from(
          runtimeState.activeRooms.values()
        ).map((r) => ({
          id: r.id,
          participantCount: r.users.length,
          isBotRoom: Boolean(r.isBotRoom),
          messageCount: r.messages.length,
          createdAt: r.createdAt,
        })),
      });
    }
  );

  // ==================== Admin Users ====================

  router.get("/admin/users", requireAuth, requireAdmin, (req, res) => {
    const q = String(req.query.q || "").trim().toLowerCase();

    const users = db.users
      .filter(
        (u) =>
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.city || "").toLowerCase().includes(q) ||
          (u.country || "").toLowerCase().includes(q)
      )
      .map((u) => ({
        ...sanitizeUser(u),
        online: runtimeState.onlineUsers.has(u.id),
      }));

    res.json({ users });
  });

  router.patch(
    "/admin/users/:id/status",
    requireAuth,
    requireAdmin,
    (req, res) => {
      const { status } = req.body || {};

      if (!["active", "suspended", "banned"].includes(status)) {
        return res.status(400).json({
          error: "Invalid account status.",
        });
      }

      const target = db.users.find(
        (u) => u.id === req.params.id
      );

      if (!target) {
        return res.status(404).json({
          error: "User not found.",
        });
      }

      if (target.id === req.user.id) {
        return res.status(400).json({
          error: "You cannot change your own status.",
        });
      }

      const previousStatus = target.status;

      if (previousStatus === status) {
        return res.json({
          user: sanitizeUser(target),
        });
      }

      target.status = status;

      saveDb();

      recordActivity(req, {
        action: "ADMIN_USER_STATUS_CHANGED",
        category: "admin",
        description: `${req.user.name} changed ${target.name}'s account status from ${previousStatus} to ${status}.`,
        targetUserId: target.id,
        targetUserName: target.name,
        metadata: {
          previousStatus,
          newStatus: status,
        },
      });

      res.json({
        user: sanitizeUser(target),
      });
    }
  );

  // ==================== Admin Reports ====================

  router.get(
    "/admin/reports",
    requireAuth,
    requireAdmin,
    (_req, res) => {
      const enriched = db.reports.map((r) => {
        const reporter = db.users.find(
          (u) => u.id === r.reporterId
        );

        const reported = db.users.find(
          (u) => u.id === r.reportedUserId
        );

        return {
          ...r,
          reporterName: reporter?.name || r.reporterId,
          reportedUserName: reported?.name || r.reportedUserId,
        };
      });

      res.json({ reports: enriched });
    }
  );

  router.patch(
    "/admin/reports/:id",
    requireAuth,
    requireAdmin,
    (req, res) => {
      const { status, actionTaken } = req.body || {};

      const report = db.reports.find(
        (r) => r.id === req.params.id
      );

      if (!report) {
        return res.status(404).json({
          error: "Report not found.",
        });
      }

      const previousStatus = report.status;
      const previousActionTaken = report.actionTaken;

      if (status) {
        if (!["open", "reviewed", "resolved", "dismissed"].includes(status)) {
          return res.status(400).json({
            error: "Invalid report status.",
          });
        }

        report.status = status;
      }

      if (typeof actionTaken === "string") {
        report.actionTaken = actionTaken.slice(0, 500);
      }

      saveDb();

      if (
        previousStatus !== report.status ||
        previousActionTaken !== report.actionTaken
      ) {
        const reportedUser = db.users.find(
          (u) => u.id === report.reportedUserId
        );

        recordActivity(req, {
          action: "ADMIN_REPORT_UPDATED",
          category: "admin",
          description: `${req.user.name} updated report ${report.id}.`,
          targetUserId: reportedUser?.id || report.reportedUserId,
          targetUserName: reportedUser?.name || "Unknown user",
          metadata: {
            reportId: report.id,
            previousStatus,
            newStatus: report.status,
            actionTaken: report.actionTaken,
          },
        });
      }

      res.json({ report });
    }
  );

  // ==================== Admin Settings ====================

  router.patch(
    "/admin/settings",
    requireAuth,
    requireAdmin,
    (req, res) => {
      const {
        maxMessagesPerMinute,
        allowNewRegistrations,
        maintenanceMode,
        profanityFilterEnabled,
      } = req.body || {};

      const previousSettings = {
        ...db.settings,
      };

      if (
        typeof maxMessagesPerMinute === "number" &&
        maxMessagesPerMinute >= 5
      ) {
        db.settings.maxMessagesPerMinute = maxMessagesPerMinute;
      }

      if (typeof allowNewRegistrations === "boolean") {
        db.settings.allowNewRegistrations = allowNewRegistrations;
      }

      if (typeof maintenanceMode === "boolean") {
        db.settings.maintenanceMode = maintenanceMode;
      }

      if (typeof profanityFilterEnabled === "boolean") {
        db.settings.profanityFilterEnabled = profanityFilterEnabled;
      }

      saveDb();

      const changedSettings = Object.keys(db.settings).filter(
        (key) => previousSettings[key] !== db.settings[key]
      );

      if (changedSettings.length > 0) {
        recordActivity(req, {
          action: "ADMIN_SETTINGS_UPDATED",
          category: "admin",
          description: `${req.user.name} updated platform settings.`,
          metadata: {
            changedSettings,
          },
        });
      }

      res.json({
        settings: db.settings,
      });
    }
  );

  // ==================== Admin Activity Logs ====================

  router.get(
    "/admin/activities",
    requireAuth,
    requireAdmin,
    (req, res) => {
      const q = String(req.query.q || "").trim().toLowerCase();
      const role = String(req.query.role || "all").toLowerCase();
      const category = String(req.query.category || "all").toLowerCase();
      const status = String(req.query.status || "all").toLowerCase();

      const from = String(req.query.from || "");
      const to = String(req.query.to || "");

      const page = Math.max(
        1,
        parseInt(req.query.page, 10) || 1
      );

      const limit = Math.min(
        100,
        Math.max(1, parseInt(req.query.limit, 10) || 20)
      );

      let activities = Array.isArray(db.activities)
        ? [...db.activities]
        : [];

      // Search by actor, target, action, or description.
      if (q) {
        activities = activities.filter((activity) => {
          const searchableValues = [
            activity.actorName,
            activity.actorEmail,
            activity.actorRole,
            activity.action,
            activity.category,
            activity.description,
            activity.targetUserName,
            activity.targetUserId,
          ];

          return searchableValues.some(
            (value) =>
              value &&
              String(value).toLowerCase().includes(q)
          );
        });
      }

      // Role filter.
      if (role !== "all") {
        activities = activities.filter(
          (activity) =>
            String(activity.actorRole || "").toLowerCase() === role
        );
      }

      // Category filter.
      if (category !== "all") {
        activities = activities.filter(
          (activity) =>
            String(activity.category || "").toLowerCase() === category
        );
      }

      // Status filter.
      if (status !== "all") {
        activities = activities.filter(
          (activity) =>
            String(activity.status || "").toLowerCase() === status
        );
      }

      // Date range filter.
      if (from) {
        const fromDate = new Date(`${from}T00:00:00.000Z`);

        if (!Number.isNaN(fromDate.getTime())) {
          activities = activities.filter((activity) => {
            const activityDate = new Date(activity.createdAt);
            return (
              !Number.isNaN(activityDate.getTime()) &&
              activityDate >= fromDate
            );
          });
        }
      }

      if (to) {
        const toDate = new Date(`${to}T23:59:59.999Z`);

        if (!Number.isNaN(toDate.getTime())) {
          activities = activities.filter((activity) => {
            const activityDate = new Date(activity.createdAt);
            return (
              !Number.isNaN(activityDate.getTime()) &&
              activityDate <= toDate
            );
          });
        }
      }

      // Latest activity first.
      activities.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

      // Summary is calculated after filters but before pagination.
      const summary = {
        total: activities.length,
        adminActivities: activities.filter(
          (a) => a.actorRole === "admin"
        ).length,
        userActivities: activities.filter(
          (a) => a.actorRole === "user"
        ).length,
        failedActivities: activities.filter(
          (a) => a.status === "failed"
        ).length,
      };

      const total = activities.length;
      const totalPages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;

      const paginatedActivities = activities.slice(
        startIndex,
        startIndex + limit
      );

      res.json({
        activities: paginatedActivities,

        summary,

        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },

        filters: {
          q,
          role,
          category,
          status,
          from,
          to,
        },
      });
    }
  );

  return router;
}
