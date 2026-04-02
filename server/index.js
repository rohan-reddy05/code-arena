const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

app.use(cors());
app.use(express.json());

const rooms = {};

/* =========================
   CREATE ROOM
========================= */
app.post("/create-room", (req, res) => {
  let roomId;

  // ensure unique room code
  do {
    roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
  } while (rooms[roomId]);

  rooms[roomId] = {
    players: [],
    problem: {
      title: "Two Sum",
      link: "https://leetcode.com/problems/two-sum/",
    },
    submissions: [],
    started: false,
    startTime: null,
    duration: 60, // seconds
  };

  res.json({ roomId });
});

/* =========================
   SOCKET LOGIC
========================= */
io.on("connection", (socket) => {
  /* -------- JOIN ROOM -------- */
  socket.on("join-room", ({ roomId, name }) => {
    const room = rooms[roomId];

    if (!room) {
      socket.emit("error", "Room does not exist");
      return;
    }

    if (!name || name.trim() === "") {
      socket.emit("error", "Invalid name");
      return;
    }

    if (room.started) {
      socket.emit("error", "Match already started");
      return;
    }

    // prevent duplicate names
    const nameExists = room.players.find((p) => p.name === name);

    if (nameExists) {
      socket.emit("error", "Name already taken");
      return;
    }

    // prevent duplicate join
    const exists = room.players.find((p) => p.id === socket.id);

    if (!exists) {
      room.players.push({
        id: socket.id,
        name,
      });
    }

    socket.join(roomId);

    // send updated players to all
    io.to(roomId).emit("players", room.players);

    // send problem only to this user
    socket.emit("problem", room.problem);
  });

  /* -------- START MATCH -------- */
  socket.on("start-match", ({ roomId }) => {
    const room = rooms[roomId];

    if (!room || room.started) return;

    room.started = true;
    room.startTime = Date.now();

    io.to(roomId).emit("match-started", {
      startTime: room.startTime,
      duration: room.duration,
    });
  });

  /* -------- SUBMIT -------- */
  socket.on("submit", ({ roomId, name }) => {
    const room = rooms[roomId];

    if (!room || !room.started) return;

    const now = Date.now();
    const elapsed = Math.floor((now - room.startTime) / 1000);

    // time over
    if (elapsed > room.duration) {
      socket.emit("error", "Time over");
      return;
    }

    // already submitted
    const already = room.submissions.find((s) => s.name === name);

    if (already) {
      socket.emit("error", "Already submitted");
      return;
    }

    // scoring logic
    const score = Math.max(0, room.duration - elapsed);

    room.submissions.push({
      name,
      time: elapsed,
      score,
    });

    // sort leaderboard
    room.submissions.sort((a, b) => b.score - a.score);

    io.to(roomId).emit("leaderboard", room.submissions);
  });

  /* -------- DISCONNECT -------- */
  socket.on("disconnect", () => {
    for (const roomId in rooms) {
      const room = rooms[roomId];

      room.players = room.players.filter((p) => p.id !== socket.id);

      // delete empty rooms (memory cleanup)
      if (room.players.length === 0) {
        delete rooms[roomId];
      } else {
        io.to(roomId).emit("players", room.players);
      }
    }
  });
});

/* =========================
   START SERVER
========================= */
server.listen(5000, () => {
  console.log("🚀 Backend running on http://localhost:5000");
});
