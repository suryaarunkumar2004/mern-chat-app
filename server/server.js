require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const path = require("path");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const fs = require("fs");

const connectDB = require("./config/db");
const Message = require("./models/Message");
const User = require("./models/User");
const { checkDND } = require("./middleware/dnd");

const messageRoutes = require("./routes/messageRoutes");
const previewRoutes = require("./routes/previewRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const roomRoutes = require("./routes/roomRoutes");
const adminRoutes = require("./routes/adminRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const autoMessageRoutes = require("./routes/autoMessageRoutes");
const deviceRoutes = require("./routes/deviceRoutes");
const dmRoutes = require("./routes/dmRoutes");
const draftRoutes = require("./routes/draftRoutes");
const groupRoutes = require("./routes/groupRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const ogRoutes = require("./routes/ogRoutes");
const pollRoutes = require("./routes/pollRoutes");
const quickReplyRoutes = require("./routes/quickReplyRoutes");
const searchRoutes = require("./routes/searchRoutes");
const stickerRoutes = require("./routes/stickerRoutes");
const templateRoutes = require("./routes/templateRoutes");

const app = express();

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

app.use(compression());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || /^http:\/\/localhost:\d+$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true,
}));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const clientDistPath = path.join(__dirname, "../client/dist");
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/", apiLimiter);

app.use("/api/messages", messageRoutes);
app.use("/api/preview", previewRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/auto-messages", autoMessageRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/dm", dmRoutes);
app.use("/api/drafts", draftRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/og", ogRoutes);
app.use("/api/polls", pollRoutes);
app.use("/api/quick-replies", quickReplyRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/stickers", stickerRoutes);
app.use("/api/templates", templateRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

connectDB();

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || /^http:\/\/localhost:\d+$/.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST"],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ['websocket', 'polling'],
});

app.set("io", io);

const onlineUsers = {};
const typingUsers = {};
const messageCache = new Map();
const roomJoinTracker = new Map();
const scheduledMessages = [];

const getRoomUsers = (room) =>
  Object.values(onlineUsers)
    .filter((u) => u.room === room)
    .map((u) => u.username);

io.on("connection", (socket) => {
  console.log(`🟢 User connected: ${socket.id}`);

  socket.on("join_room", async ({ username, room }) => {
    const user = username || "Anonymous";
    const rm = room || "General Lounge";

    const previousRoom = onlineUsers[socket.id]?.room;
    if (previousRoom && previousRoom !== rm) {
      socket.leave(previousRoom);
    }

    socket.join(rm);
    onlineUsers[socket.id] = { username: user, room: rm };

    try {
      await User.findOneAndUpdate(
        { username: user },
        { isOnline: true, lastSeen: new Date() },
        { upsert: true }
      );
    } catch (err) {
      console.error("User update error:", err);
    }

    const joinKey = `${user}-${rm}`;
    if (!roomJoinTracker.has(joinKey)) {
      roomJoinTracker.set(joinKey, Date.now());

      const joinMessage = {
        _id: new mongoose.Types.ObjectId().toString(),
        username: "System",
        text: `${user} joined the chat`,
        room: rm,
        createdAt: new Date(),
      };

      io.to(rm).emit("receive_message", joinMessage);
    }

    io.emit("online_users_update", Object.values(onlineUsers));
    io.to(rm).emit("online_users", getRoomUsers(rm));

    const cachedMessages = messageCache.get(rm) || [];
    if (cachedMessages.length > 0) {
      socket.emit("cached_messages", cachedMessages.slice(-50));
    }
  });

  socket.on("join_dm", ({ username }) => {
    socket.join(`user-${username}`);
  });

  socket.on("switch_room", ({ username, oldRoom, newRoom }) => {
    const user = username || "Anonymous";
    const newRm = newRoom || "General Lounge";

    if (oldRoom) {
      socket.leave(oldRoom);
      io.to(oldRoom).emit("receive_message", {
        _id: new mongoose.Types.ObjectId().toString(),
        username: "System",
        text: `${user} left the room`,
        room: oldRoom,
        createdAt: new Date(),
      });
      io.to(oldRoom).emit("online_users", getRoomUsers(oldRoom));
    }

    socket.join(newRm);
    onlineUsers[socket.id] = { username: user, room: newRm };

    io.to(newRm).emit("receive_message", {
      _id: new mongoose.Types.ObjectId().toString(),
      username: "System",
      text: `${user} joined ${newRm}`,
      room: newRm,
      createdAt: new Date(),
    });

    io.emit("online_users_update", Object.values(onlineUsers));
    io.to(newRm).emit("online_users", getRoomUsers(newRm));
  });

  socket.on("send_message", async (data) => {
    const user = data.username || "Anonymous";
    const text = data.text;
    const rm = data.room || "General Lounge";

    if (!text) return;

    try {
      const saved = await Message.create({
        username: user,
        text,
        room: rm,
        replyTo: data.replyTo || null,
        reactions: [],
        readBy: [],
        deliveredTo: [],
        attachments: data.attachments || [],
        isPinned: false,
      });

      if (!messageCache.has(rm)) {
        messageCache.set(rm, []);
      }
      messageCache.get(rm).push(saved);
      if (messageCache.get(rm).length > 100) {
        messageCache.get(rm).shift();
      }

      io.emit("receive_message", saved);

      try {
        const allUsers = await User.find({ keywordAlerts: { $exists: true, $ne: [] } });
        const messageWords = text.toLowerCase().split(' ');

        for (const u of allUsers) {
          if (u.username === user) continue;

          const matchedKeywords = u.keywordAlerts.filter(keyword =>
            messageWords.includes(keyword.toLowerCase())
          );

          if (matchedKeywords.length > 0) {
            io.to(`user-${u.username}`).emit('keyword_alert', {
              matchedKeywords,
              sender: user,
              room: rm,
              message: text,
            });

            const alertMsg = {
              _id: new mongoose.Types.ObjectId().toString(),
              username: '🔔 Alert',
              text: `🔑 Keyword alert: "${matchedKeywords.join(', ')}" from ${user}`,
              room: rm,
              createdAt: new Date(),
              isAlert: true,
            };
            io.to(`user-${u.username}`).emit('receive_message', alertMsg);
          }
        }
      } catch (err) {
        console.error('Keyword alert error:', err);
      }

      try {
        const roomUsers = getRoomUsers(rm);
        for (const username of roomUsers) {
          if (username !== user) {
            const isDND = await checkDND(username);
            if (!isDND) {
              io.to(`user-${username}`).emit('new_message_notification', {
                from: user,
                message: text,
                room: rm,
              });
            }
          }
        }
      } catch (err) {
        console.error('DND notification error:', err);
      }

    } catch (err) {
      console.error("Message save error:", err.message);
      io.emit("receive_message", {
        _id: new mongoose.Types.ObjectId().toString(),
        username: user,
        text,
        room: rm,
        replyTo: data.replyTo || null,
        reactions: [],
        readBy: [],
        deliveredTo: [],
        attachments: data.attachments || [],
        isPinned: false,
        createdAt: new Date(),
      });
    }
  });

  socket.on("forward_message", async ({ messageId, targetRoom, username }) => {
    try {
      const msg = await Message.findById(messageId);
      if (!msg) return;

      const forwardedMsg = {
        _id: new mongoose.Types.ObjectId().toString(),
        username: username,
        text: `📨 Forwarded from ${msg.username}: ${msg.text}`,
        room: targetRoom,
        attachments: msg.attachments || [],
        createdAt: new Date(),
        isForwarded: true,
        originalSender: msg.username,
      };

      io.to(targetRoom).emit("receive_message", forwardedMsg);
    } catch (err) {
      console.error("Forward error:", err);
    }
  });

  socket.on("delete_for_everyone", async ({ messageId, room }) => {
    try {
      await Message.findByIdAndDelete(messageId);
      io.to(room).emit("message_deleted", { id: messageId, room, deletedForEveryone: true });
    } catch (err) {
      console.error("Delete for everyone error:", err);
    }
  });

  socket.on("star_message", async ({ messageId, username }) => {
    try {
      const msg = await Message.findById(messageId);
      if (msg) {
        if (!msg.starred) msg.starred = [];
        const index = msg.starred.indexOf(username);
        if (index > -1) {
          msg.starred.splice(index, 1);
        } else {
          msg.starred.push(username);
        }
        await msg.save();
        io.emit("message_starred_updated", {
          messageId,
          starred: msg.starred
        });
      }
    } catch (err) {
      console.error("Star error:", err);
    }
  });

  socket.on("schedule_message", async ({ username, room, text, scheduledAt }) => {
    try {
      const scheduledMsg = {
        _id: new mongoose.Types.ObjectId().toString(),
        username,
        text,
        room,
        scheduledAt: new Date(scheduledAt),
        sent: false,
        createdAt: new Date(),
      };
      scheduledMessages.push(scheduledMsg);
      io.emit("message_scheduled", scheduledMsg);
    } catch (err) {
      console.error("Schedule error:", err);
    }
  });

  socket.on("leave_room", ({ username, room }) => {
    const user = username || "Anonymous";
    const rm = room || "General Lounge";

    socket.leave(rm);
    delete onlineUsers[socket.id];

    io.to(rm).emit("receive_message", {
      _id: new mongoose.Types.ObjectId().toString(),
      username: "System",
      text: `${user} left the chat`,
      room: rm,
      createdAt: new Date(),
    });

    io.emit("online_users_update", Object.values(onlineUsers));
    io.to(rm).emit("online_users", getRoomUsers(rm));
  });

  socket.on("add_reaction", async ({ messageId, emoji, username, room }) => {
    try {
      const msg = await Message.findById(messageId);
      if (msg) {
        const existingIndex = msg.reactions.findIndex(r => r.username === username);

        if (existingIndex !== -1) {
          if (msg.reactions[existingIndex].emoji === emoji) {
            msg.reactions.splice(existingIndex, 1);
          } else {
            msg.reactions[existingIndex].emoji = emoji;
          }
        } else {
          msg.reactions.push({ emoji, username });
        }

        await msg.save();
        io.to(room).emit("reaction_updated", { messageId, reactions: msg.reactions, room });
      }
    } catch (err) {
      console.error("Reaction error:", err);
    }
  });

  socket.on("pin_message", async ({ messageId, room }) => {
    try {
      const msg = await Message.findById(messageId);
      if (msg) {
        msg.isPinned = !msg.isPinned;
        await msg.save();
        io.emit("message_pinned_updated", { messageId, isPinned: msg.isPinned, room });
      }
    } catch (err) {
      console.error("Pin error:", err.message);
    }
  });

  socket.on("delete_message", async ({ id, room }) => {
    try {
      await Message.findByIdAndDelete(id);
      io.emit("message_deleted", { id, room });
    } catch (err) {
      console.error("Delete error:", err.message);
    }
  });

  socket.on("edit_message", async ({ messageId, newText, room }) => {
    try {
      const msg = await Message.findById(messageId);
      if (msg) {
        msg.text = newText;
        msg.editedAt = new Date();
        await msg.save();
        io.emit("message_edited", { messageId, newText, room, editedAt: msg.editedAt });
      }
    } catch (err) {
      console.error("Edit error:", err);
    }
  });

  socket.on("mark_as_read", async ({ messageId, username, room }) => {
    try {
      const msg = await Message.findById(messageId);
      if (msg) {
        const alreadyRead = msg.readBy.some(r => r.username === username);
        if (!alreadyRead) {
          msg.readBy.push({ username, readAt: new Date() });
          await msg.save();
          io.to(room).emit("message_read_update", {
            messageId,
            readBy: msg.readBy,
            username
          });
        }
      }
    } catch (err) {
      console.error("Mark as read error:", err);
    }
  });

  socket.on("typing", (data) => {
    const room = data.room;
    const username = data.username;
    const status = data.status || 'is typing...';

    if (!typingUsers[room]) typingUsers[room] = new Set();
    typingUsers[room].add(username);

    socket.to(room).emit("display_typing", {
      username: username,
      room: room,
      status: status,
    });
  });

  socket.on("stop_typing", (data) => {
    const room = data.room;
    const username = data.username;

    if (typingUsers[room]) {
      typingUsers[room].delete(username);
    }

    socket.to(room).emit("hide_typing", { room: room });
  });

  socket.on("request_stats", async () => {
    try {
      const totalMessages = await Message.countDocuments();
      const onlineUsersCount = await User.countDocuments({ isOnline: true });
      const totalUsers = await User.countDocuments();
      const activeRooms = await Message.distinct('room');

      socket.emit("stats_update", {
        totalMessages,
        onlineUsers: onlineUsersCount,
        totalUsers,
        activeRooms: activeRooms.length,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Stats request error:", err);
    }
  });

  socket.on("disconnect", () => {
    const user = onlineUsers[socket.id];
    if (user) {
      const { username, room } = user;
      delete onlineUsers[socket.id];

      User.findOneAndUpdate(
        { username },
        { isOnline: false, lastSeen: new Date() }
      ).catch(err => console.error("User offline update error:", err));

      io.to(room).emit("receive_message", {
        _id: new mongoose.Types.ObjectId().toString(),
        username: "System",
        text: `${username} left the chat`,
        room,
        createdAt: new Date(),
      });

      io.emit("online_users_update", Object.values(onlineUsers));
      io.to(room).emit("online_users", getRoomUsers(room));
    }
  });
});

setInterval(() => {
  Object.keys(typingUsers).forEach(room => {
    if (typingUsers[room].size === 0) {
      delete typingUsers[room];
    }
  });
}, 60000);

setInterval(async () => {
  const now = new Date();
  const toSend = scheduledMessages.filter(m =>
    !m.sent && new Date(m.scheduledAt) <= now
  );

  for (const msg of toSend) {
    try {
      const saved = await Message.create({
        username: msg.username,
        text: msg.text,
        room: msg.room,
        scheduledAt: msg.scheduledAt,
        sent: true,
        reactions: [],
        readBy: [],
      });
      io.to(msg.room).emit("receive_message", saved);
      msg.sent = true;
    } catch (err) {
      console.error("Scheduled message error:", err);
    }
  }
}, 10000);

setInterval(async () => {
  try {
    const totalMessages = await Message.countDocuments();
    const onlineUsersCount = await User.countDocuments({ isOnline: true });
    const totalUsers = await User.countDocuments();
    const activeRooms = await Message.distinct('room');

    const stats = {
      totalMessages,
      onlineUsers: onlineUsersCount,
      totalUsers,
      activeRooms: activeRooms.length,
      timestamp: new Date().toISOString(),
    };

    io.emit('stats_update', stats);
  } catch (err) {
    console.error('Stats update error:', err);
  }
}, 10000);

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath, {
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".css")) {
        res.setHeader("Content-Type", "text/css; charset=UTF-8");
      } else if (filePath.endsWith(".js")) {
        res.setHeader("Content-Type", "application/javascript; charset=UTF-8");
      }
    }
  }));

  app.use("/assets", express.static(path.join(clientDistPath, "assets"), {
    maxAge: "1d",
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".css")) {
        res.setHeader("Content-Type", "text/css; charset=UTF-8");
      } else if (filePath.endsWith(".js")) {
        res.setHeader("Content-Type", "application/javascript; charset=UTF-8");
      }
    }
  }));

  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/socket.io") || req.path.startsWith("/uploads") || req.path.includes(".")) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready`);
  console.log(`🗄️  MongoDB: ${process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chatapp'}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`❌ Port ${PORT} is in use. Kill the process using it and restart.`);
    process.exit(1);
  } else {
    throw err;
  }
});
