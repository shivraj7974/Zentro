import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // In production, replace with client URL
    methods: ["GET", "POST"],
  },
});

let waitingUsers = [];
let usersOnline = 0;

io.on("connection", (socket) => {
  usersOnline++;
  io.emit("users-online", usersOnline);
  console.log("User connected:", socket.id);

  socket.on("join", ({ interests } = {}) => {
    const userInterests = Array.isArray(interests) ? interests.map(i => i.toLowerCase()) : [];

    // Find match
    const matchIndex = waitingUsers.findIndex((user) => {
      if (user.id === socket.id) return false;

      // logic: if either wants specific interests, check overlap.
      // If both have NO interests, they match.
      const userHasInterests = user.interests.length > 0;
      const meHasInterests = userInterests.length > 0;

      if (!userHasInterests && !meHasInterests) return true;
      if (userHasInterests && meHasInterests) {
        return user.interests.some(i => userInterests.includes(i));
      }
      return false;
    });

    if (matchIndex !== -1) {
      const partner = waitingUsers[matchIndex];
      waitingUsers.splice(matchIndex, 1);

      const roomId = `${partner.id}-${socket.id}`;
      socket.join(roomId);
      partner.socket.join(roomId);

      const commonInterests = userInterests.filter(i => partner.interests.includes(i));

      io.to(roomId).emit("matched", { roomId, commonInterests });
      socket.emit("partnerId", partner.id);
      partner.socket.emit("partnerId", socket.id);

      console.log(`Matched ${socket.id} with ${partner.id} in room ${roomId}`);
    } else {
      waitingUsers.push({
        id: socket.id,
        socket: socket,
        interests: userInterests
      });
      console.log(`User ${socket.id} added to queue with interests: ${userInterests}`);
    }
  });

  socket.on("offer", (payload) => {
    io.to(payload.target).emit("offer", payload);
  });

  socket.on("answer", (payload) => {
    io.to(payload.target).emit("answer", payload);
  });

  socket.on("ice-candidate", (payload) => {
    io.to(payload.target).emit("ice-candidate", payload);
  });

  socket.on("message", (payload) => {
    socket.to(payload.roomId).emit("message", payload.message);
  });

  socket.on("skip", () => {
    const rooms = Array.from(socket.rooms);
    rooms.forEach((room) => {
      if (room !== socket.id) {
        socket.to(room).emit("partner-skipped");
        socket.leave(room);
      }
    });
    waitingUsers = waitingUsers.filter(u => u.id !== socket.id);
  });

  socket.on("disconnect", () => {
    usersOnline--;
    io.emit("users-online", usersOnline);
    waitingUsers = waitingUsers.filter(u => u.id !== socket.id);

    const rooms = Array.from(socket.rooms);
    rooms.forEach((room) => {
      if (room !== socket.id) {
        socket.to(room).emit("partner-disconnected");
      }
    });
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
