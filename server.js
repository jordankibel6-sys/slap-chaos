const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

const rooms = new Map();
const MAX_PLAYERS = 12;
const makeCode = () => crypto.randomBytes(3).toString("hex").toUpperCase();

function safeName(value) {
  return String(value || "Player").replace(/[<>]/g, "").trim().slice(0, 16) || "Player";
}
function roomSummary(room) {
  return {
    code: room.code,
    players: [...room.players.values()].map(p => ({
      id: p.id, name: p.name, x: p.x, y: p.y, color: p.color, score: p.score
    }))
  };
}
function broadcast(room) {
  io.to(room.code).emit("state", roomSummary(room));
}

io.on("connection", socket => {
  socket.on("createRoom", ({ name } = {}, done = () => {}) => {
    let code;
    do { code = makeCode(); } while (rooms.has(code));
    const room = { code, players: new Map(), createdAt: Date.now() };
    rooms.set(code, room);
    joinRoom(socket, room, name, done);
  });

  socket.on("joinRoom", ({ code, name } = {}, done = () => {}) => {
    const room = rooms.get(String(code || "").toUpperCase());
    if (!room) return done({ ok: false, error: "Room not found. Check the code." });
    joinRoom(socket, room, name, done);
  });

  socket.on("move", ({ x, y } = {}) => {
    const room = findRoomFor(socket.id);
    if (!room) return;
    const player = room.players.get(socket.id);
    player.x = Math.max(24, Math.min(776, Number(x) || player.x));
    player.y = Math.max(24, Math.min(476, Number(y) || player.y));
    broadcast(room);
  });

  socket.on("slap", () => {
    const room = findRoomFor(socket.id);
    if (!room) return;
    const attacker = room.players.get(socket.id);
    let target = null, best = 115;
    for (const p of room.players.values()) {
      if (p.id === attacker.id) continue;
      const d = Math.hypot(p.x - attacker.x, p.y - attacker.y);
      if (d < best) { best = d; target = p; }
    }
    if (target) {
      target.x = Math.max(24, Math.min(776, target.x + (target.x < attacker.x ? -70 : 70)));
      target.y = Math.max(24, Math.min(476, target.y + (target.y < attacker.y ? -45 : 45)));
      attacker.score += 1;
      io.to(room.code).emit("announcement", `${attacker.name} slapped ${target.name}!`);
      broadcast(room);
    } else {
      socket.emit("announcement", "Nobody is close enough to slap!");
    }
  });

  socket.on("disconnect", () => {
    const room = findRoomFor(socket.id);
    if (!room) return;
    room.players.delete(socket.id);
    if (room.players.size === 0) rooms.delete(room.code);
    else broadcast(room);
  });
});

function findRoomFor(id) {
  for (const room of rooms.values()) if (room.players.has(id)) return room;
  return null;
}
function joinRoom(socket, room, name, done) {
  if (room.players.size >= MAX_PLAYERS) return done({ ok: false, error: "This room is full (12 players max)." });
  for (const old of rooms.values()) old.players.delete(socket.id);
  socket.join(room.code);
  const colors = ["#ff6b6b", "#ffd166", "#06d6a0", "#4cc9f0", "#b197fc", "#f78c6b"];
  room.players.set(socket.id, {
    id: socket.id, name: safeName(name),
    x: 400 + (Math.random() - 0.5) * 220,
    y: 250 + (Math.random() - 0.5) * 140,
    color: colors[room.players.size % colors.length], score: 0
  });
  done({ ok: true, code: room.code });
  broadcast(room);
}

server.listen(PORT, () => console.log(`SLAP CHAOS running on port ${PORT}`));