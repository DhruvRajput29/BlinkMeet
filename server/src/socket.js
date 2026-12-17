
import crypto from "crypto";
import { verifyToken } from "./auth.js";
import { db, logActivity } from "./store.js";

export const runtimeState = {
  onlineUsers: new Map(),
  waitingQueue: [],
  activeRooms: new Map(),
  userRoom: new Map(),
  rateBuckets: new Map(),
  disconnectTimers: new Map(),
};

const RECONNECT_GRACE_PERIOD = 5000;

const BOT_REPLIES = [
  "Hey there! Nice to meet you on BlinkMeet. What are you up to today?",
  "That's awesome! I'm BlinkBot — here so you can test real-time messaging, typing indicators, and emojis anytime.",
  "Feel free to open a second browser tab and log in as Maya or Alex to test live user-to-user random matching!",
  "Haha, good point! Real-time Socket.IO delivery is working smoothly.",
  "You can also test clicking 'Next' to re-queue or 'End Chat' to close this session.",
];

/**
 * Records socket activities without interrupting real-time functionality.
 * Message contents and private chat data are never stored in activity logs.
 */
function recordSocketActivity(socket, userId, details = {}) {
  try {
    const user = db.users.find((u) => u.id === userId);

    logActivity({
      actorId: user?.id || userId || null,
      actorName: user?.name || "Unknown user",
      actorEmail: user?.email || null,
      actorRole: user?.role || "user",

      action: details.action,
      category: details.category || "random_chat",
      description: details.description || "",

      targetUserId: details.targetUserId || null,
      targetUserName: details.targetUserName || null,

      metadata: details.metadata || {},

      ipAddress: socket?.handshake?.address || null,
      userAgent: socket?.handshake?.headers?.["user-agent"] || null,

      status: details.status || "success",
    });
  } catch (error) {
    console.error("Socket activity logging failed:", error.message);
  }
}

function isBlockedBetween(userAId, userBId) {
  const userA = db.users.find((u) => u.id === userAId);
  const userB = db.users.find((u) => u.id === userBId);

  if (!userA || !userB) return false;

  return (
    (userA.blockedUsers || []).includes(userBId) ||
    (userB.blockedUsers || []).includes(userAId)
  );
}

function removeFromQueue(userId) {
  runtimeState.waitingQueue = runtimeState.waitingQueue.filter(
    (entry) => entry.userId !== userId
  );
}

function checkRateLimit(userId) {
  const now = Date.now();
  const limit = db.settings.maxMessagesPerMinute || 25;

  const recent = (runtimeState.rateBuckets.get(userId) || []).filter(
    (timestamp) => now - timestamp < 60_000
  );

  if (recent.length >= limit) {
    return false;
  }

  recent.push(now);
  runtimeState.rateBuckets.set(userId, recent);

  return true;
}

/**
 * Ends an active chat room and informs the other participant.
 */
function leaveActiveRoom(io, userId, reason = "partner_left", socket = null) {
  const roomId = runtimeState.userRoom.get(userId);

  if (!roomId) return;

  const room = runtimeState.activeRooms.get(roomId);

  runtimeState.userRoom.delete(userId);

  if (!room) return;

  const partnerId = room.users.find((id) => id !== userId);

  const partner = partnerId
    ? db.users.find((u) => u.id === partnerId)
    : null;

  recordSocketActivity(socket, userId, {
    action: "CHAT_SESSION_ENDED",
    category: "random_chat",
    description: "A random chat session ended.",
    targetUserId: partner?.id || null,
    targetUserName: partner?.name || null,
    metadata: {
      roomId,
      reason,
      isBotRoom: Boolean(room.isBotRoom),
    },
  });

  if (partnerId && partnerId !== "blinkbot") {
    runtimeState.userRoom.delete(partnerId);

    const partnerSockets = runtimeState.onlineUsers.get(partnerId);

    if (partnerSockets) {
      for (const sid of partnerSockets) {
        io.to(sid).emit("chat:ended", {
          roomId,
          reason,
        });
      }
    }
  }

  runtimeState.activeRooms.delete(roomId);
}

/**
 * Matches users from the waiting queue.
 */
function tryMatchUsers(io) {
  while (runtimeState.waitingQueue.length >= 2) {
    const first = runtimeState.waitingQueue[0];

    let matchIdx = -1;

    for (let i = 1; i < runtimeState.waitingQueue.length; i++) {
      const candidate = runtimeState.waitingQueue[i];

      if (candidate.userId === first.userId) continue;

      if (isBlockedBetween(first.userId, candidate.userId)) continue;

      const prefMatch =
        first.preference === "Any" ||
        candidate.preference === "Any" ||
        first.preference === candidate.preference;

      if (prefMatch) {
        matchIdx = i;
        break;
      }
    }

    if (matchIdx === -1) break;

    const second = runtimeState.waitingQueue[matchIdx];

    removeFromQueue(first.userId);
    removeFromQueue(second.userId);

    const user1 = db.users.find((u) => u.id === first.userId);
    const user2 = db.users.find((u) => u.id === second.userId);

    if (!user1 || !user2) continue;

    const roomId = `room-${crypto.randomUUID().slice(0, 8)}`;

    const room = {
      id: roomId,
      users: [user1.id, user2.id],
      isBotRoom: false,
      createdAt: new Date().toISOString(),
      messages: [],
    };

    runtimeState.activeRooms.set(roomId, room);
    runtimeState.userRoom.set(user1.id, roomId);
    runtimeState.userRoom.set(user2.id, roomId);

    recordSocketActivity(null, user1.id, {
      action: "RANDOM_CHAT_MATCHED",
      category: "random_chat",
      description: `Matched with ${user2.name} in Random Chat.`,
      targetUserId: user2.id,
      targetUserName: user2.name,
      metadata: {
        roomId,
        preference: first.preference,
      },
    });

    recordSocketActivity(null, user2.id, {
      action: "RANDOM_CHAT_MATCHED",
      category: "random_chat",
      description: `Matched with ${user1.name} in Random Chat.`,
      targetUserId: user1.id,
      targetUserName: user1.name,
      metadata: {
        roomId,
        preference: second.preference,
      },
    });

    io.to(first.socketId).emit("match:found", {
      roomId,
      partner: {
        id: user2.id,
        name: user2.name,
        avatarColor: user2.avatarColor,
        topic: second.preference,
        online: true,
      },
    });

    io.to(second.socketId).emit("match:found", {
      roomId,
      partner: {
        id: user1.id,
        name: user1.name,
        avatarColor: user1.avatarColor,
        topic: first.preference,
        online: true,
      },
    });
  }
}

export function initSocket(io) {
  // ==================== Socket Authentication ====================

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const payload = verifyToken(token);
      const user = db.users.find((u) => u.id === payload.sub);

      if (!user || user.status !== "active") {
        return next(new Error("Account unavailable"));
      }

      socket.userId = user.id;
      socket.userRole = user.role;

      next();
    } catch {
      try {
        logActivity({
          actorId: null,
          actorName: "Unknown visitor",
          actorEmail: null,
          actorRole: "guest",
          action: "SOCKET_AUTH_FAILED",
          category: "security",
          description:
            "A Socket.IO connection was rejected due to an invalid token.",
          metadata: {},
          ipAddress: socket.handshake.address || null,
          userAgent: socket.handshake.headers?.["user-agent"] || null,
          status: "failed",
        });
      } catch (error) {
        console.error(
          "Socket authentication logging failed:",
          error.message
        );
      }

      next(new Error("Invalid token"));
    }
  });

  // ==================== Socket Connection ====================

  io.on("connection", (socket) => {
    const userId = socket.userId;

    // Cancel a pending offline event if the user reconnects.
    const pendingDisconnect = runtimeState.disconnectTimers.get(userId);

    if (pendingDisconnect) {
      clearTimeout(pendingDisconnect);
      runtimeState.disconnectTimers.delete(userId);
    }

    const isFirstConnection = !runtimeState.onlineUsers.has(userId);

    if (!runtimeState.onlineUsers.has(userId)) {
      runtimeState.onlineUsers.set(userId, new Set());
    }

    runtimeState.onlineUsers.get(userId).add(socket.id);

    // Update the socket ID if the user was waiting in the queue.
    runtimeState.waitingQueue = runtimeState.waitingQueue.map((entry) =>
      entry.userId === userId
        ? { ...entry, socketId: socket.id }
        : entry
    );

    // Record and broadcast only a genuinely new online session.
    if (isFirstConnection) {
      recordSocketActivity(socket, userId, {
        action: "USER_ONLINE",
        category: "presence",
        description: "User came online.",
      });

      // Notify connected clients that this user is online.
      io.emit("presence:changed", {
        userId,
        online: true,
      });
    }

    io.emit("presence:count", {
      onlineCount: runtimeState.onlineUsers.size,
    });

    // ==================== Random Chat Queue ====================

    socket.on("queue:join", ({ preference = "Any" } = {}) => {
      if (socket.userRole === "admin") {
        socket.emit("chat:error", {
          message: "Admin accounts cannot join user chat queues.",
        });
        return;
      }

      leaveActiveRoom(io, userId, "partner_next", socket);

      const alreadyWaiting = runtimeState.waitingQueue.some(
        (entry) => entry.userId === userId
      );

      removeFromQueue(userId);

      runtimeState.waitingQueue.push({
        userId,
        socketId: socket.id,
        preference,
        joinedAt: Date.now(),
      });

      if (!alreadyWaiting) {
        recordSocketActivity(socket, userId, {
          action: "RANDOM_CHAT_QUEUE_JOINED",
          category: "random_chat",
          description: "User joined the Random Chat waiting queue.",
          metadata: { preference },
        });
      }

      socket.emit("queue:waiting", {
        position: runtimeState.waitingQueue.length,
      });

      tryMatchUsers(io);
    });

    socket.on("queue:leave", () => {
      const wasWaiting = runtimeState.waitingQueue.some(
        (entry) => entry.userId === userId
      );

      removeFromQueue(userId);

      if (wasWaiting) {
        recordSocketActivity(socket, userId, {
          action: "RANDOM_CHAT_QUEUE_LEFT",
          category: "random_chat",
          description: "User left the Random Chat waiting queue.",
        });
      }

      socket.emit("queue:left");
    });

    // ==================== BlinkBot Chat ====================

    socket.on("queue:bot", () => {
      if (socket.userRole === "admin") {
        socket.emit("chat:error", {
          message: "Admin accounts cannot use the user chat room.",
        });
        return;
      }

      leaveActiveRoom(io, userId, "partner_next", socket);
      removeFromQueue(userId);

      const roomId = `bot-${crypto.randomUUID().slice(0, 8)}`;

      runtimeState.activeRooms.set(roomId, {
        id: roomId,
        users: [userId, "blinkbot"],
        isBotRoom: true,
        createdAt: new Date().toISOString(),
        messages: [],
      });

      runtimeState.userRoom.set(userId, roomId);

      recordSocketActivity(socket, userId, {
        action: "BOT_CHAT_STARTED",
        category: "random_chat",
        description: "User started a BlinkBot practice session.",
        metadata: {
          roomId,
          partner: "BlinkBot",
        },
      });

      socket.emit("match:found", {
        roomId,
        partner: {
          id: "blinkbot",
          name: "BlinkBot (Solo Demo)",
          avatarColor: "#0d9488",
          topic: "Demo Practice",
          online: true,
          isBot: true,
        },
      });
    });

    // ==================== Chat Messages ====================

    socket.on("chat:message", ({ roomId, text } = {}) => {
      const cleanText = String(text || "").trim().slice(0, 1000);

      if (!cleanText) return;

      const activeRoomId = runtimeState.userRoom.get(userId);

      if (!activeRoomId || activeRoomId !== roomId) {
        socket.emit("chat:error", {
          message: "This chat session is no longer active.",
        });
        return;
      }

      if (!checkRateLimit(userId)) {
        recordSocketActivity(socket, userId, {
          action: "CHAT_MESSAGE_RATE_LIMITED",
          category: "security",
          description:
            "A chat message was rejected because the user exceeded the message rate limit.",
          status: "blocked",
        });

        socket.emit("chat:error", {
          message:
            "You are sending messages too quickly. Please wait a moment.",
        });

        return;
      }

      const room = runtimeState.activeRooms.get(roomId);

      if (!room) return;

      const msg = {
        id: crypto.randomUUID(),
        roomId,
        senderId: userId,
        text: cleanText,
        timestamp: new Date().toISOString(),
      };

      room.messages.push(msg);

      // Record the event only. Never record message text.
      recordSocketActivity(socket, userId, {
        action: "CHAT_MESSAGE_SENT",
        category: "messaging",
        description: "User sent a Random Chat message.",
        metadata: {
          roomId,
          isBotRoom: Boolean(room.isBotRoom),
        },
      });

      for (const participantId of room.users) {
        if (participantId === "blinkbot") continue;

        const sockets = runtimeState.onlineUsers.get(participantId);

        if (sockets) {
          for (const sid of sockets) {
            io.to(sid).emit("chat:message", msg);
          }
        }
      }

      // BlinkBot response
      if (room.isBotRoom) {
        socket.emit("chat:typing", {
          roomId,
          isTyping: true,
        });

        setTimeout(() => {
          if (!runtimeState.activeRooms.has(roomId)) return;

          socket.emit("chat:typing", {
            roomId,
            isTyping: false,
          });

          const reply = {
            id: crypto.randomUUID(),
            roomId,
            senderId: "blinkbot",
            text: BOT_REPLIES[
              Math.floor(Math.random() * BOT_REPLIES.length)
            ],
            timestamp: new Date().toISOString(),
          };

          room.messages.push(reply);
          socket.emit("chat:message", reply);
        }, 850);
      }
    });

    // ==================== Typing Indicator ====================

    socket.on("chat:typing", ({ roomId, isTyping } = {}) => {
      const activeRoomId = runtimeState.userRoom.get(userId);

      if (!activeRoomId || activeRoomId !== roomId) return;

      const room = runtimeState.activeRooms.get(roomId);

      if (!room) return;

      const partnerId = room.users.find((id) => id !== userId);

      if (!partnerId || partnerId === "blinkbot") return;

      const partnerSockets = runtimeState.onlineUsers.get(partnerId);

      if (partnerSockets) {
        for (const sid of partnerSockets) {
          io.to(sid).emit("chat:typing", {
            roomId,
            isTyping: Boolean(isTyping),
          });
        }
      }
    });

    // ==================== End Chat ====================

    socket.on("chat:end", () => {
      leaveActiveRoom(io, userId, "ended_by_partner", socket);

      socket.emit("chat:ended", {
        reason: "ended_by_you",
      });
    });

    // ==================== Next Chat ====================

    socket.on("chat:next", ({ preference = "Any" } = {}) => {
      leaveActiveRoom(io, userId, "partner_next", socket);

      const alreadyWaiting = runtimeState.waitingQueue.some(
        (entry) => entry.userId === userId
      );

      removeFromQueue(userId);

      runtimeState.waitingQueue.push({
        userId,
        socketId: socket.id,
        preference,
        joinedAt: Date.now(),
      });

      if (!alreadyWaiting) {
        recordSocketActivity(socket, userId, {
          action: "RANDOM_CHAT_NEXT",
          category: "random_chat",
          description: "User requested another Random Chat partner.",
          metadata: { preference },
        });
      }

      socket.emit("queue:waiting", {
        position: runtimeState.waitingQueue.length,
      });

      tryMatchUsers(io);
    });

    // ==================== Disconnect ====================

    socket.on("disconnect", () => {
      const set = runtimeState.onlineUsers.get(userId);

      if (set) {
        set.delete(socket.id);

        // Wait until the final socket disconnects.
        if (set.size === 0) {
          const disconnectTimer = setTimeout(() => {
            // Ignore an old timer if it was replaced or cancelled.
            if (
              runtimeState.disconnectTimers.get(userId) !== disconnectTimer
            ) {
              return;
            }

            runtimeState.disconnectTimers.delete(userId);

            const currentSockets = runtimeState.onlineUsers.get(userId);

            // The user reconnected during the grace period.
            if (currentSockets && currentSockets.size > 0) {
              return;
            }

            // The user is genuinely offline.
            runtimeState.onlineUsers.delete(userId);

            io.emit("presence:changed", {
              userId,
              online: false,
            });

            recordSocketActivity(socket, userId, {
              action: "USER_OFFLINE",
              category: "presence",
              description: "User went offline.",
            });

            removeFromQueue(userId);

            leaveActiveRoom(
              io,
              userId,
              "partner_disconnected",
              socket
            );

            io.emit("presence:count", {
              onlineCount: runtimeState.onlineUsers.size,
            });
          }, RECONNECT_GRACE_PERIOD);

          runtimeState.disconnectTimers.set(userId, disconnectTimer);
        }
      }

      io.emit("presence:count", {
        onlineCount: runtimeState.onlineUsers.size,
      });
    });
  });
}
