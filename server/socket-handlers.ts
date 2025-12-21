import { Server, Socket } from "socket.io";
import * as gameState from "./game-state";
import { setWordSchema, letterGuessSchema, solveGuessSchema, roomSettingsSchema } from "@shared/schema";
import type { RoomSettings, SetWordInput, LetterGuessInput, SolveGuessInput } from "@shared/schema";

interface SocketData {
  playerId: string | null;
  roomId: string | null;
}

const socketToPlayer = new Map<string, { playerId: string; roomId: string }>();

export function setupSocketHandlers(io: Server) {
  io.on("connection", (socket: Socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on("room:create", (data: { playerName: string }, callback) => {
      try {
        const { room, playerId, roomId } = gameState.createRoom(data.playerName);
        
        socketToPlayer.set(socket.id, { playerId, roomId });
        socket.join(roomId);
        socket.emit("connected", playerId);
        
        callback({ success: true, roomId, playerId });
        io.to(roomId).emit("room:update", room);
      } catch (error) {
        callback({ success: false, error: "Failed to create room" });
      }
    });

    socket.on("room:join", (data: { roomId: string; playerName: string }, callback) => {
      try {
        const result = gameState.joinRoom(data.roomId.toUpperCase(), data.playerName);
        
        if (!result) {
          callback({ success: false, error: "Room not found or full" });
          return;
        }

        const { room, playerId } = result;
        socketToPlayer.set(socket.id, { playerId, roomId: data.roomId.toUpperCase() });
        socket.join(data.roomId.toUpperCase());
        socket.emit("connected", playerId);
        
        callback({ success: true, playerId });
        io.to(data.roomId.toUpperCase()).emit("room:update", room);
      } catch (error) {
        callback({ success: false, error: "Failed to join room" });
      }
    });

    socket.on("lobby:readyToggle", () => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const room = gameState.toggleReady(playerData.roomId, playerData.playerId);
      if (room) {
        io.to(playerData.roomId).emit("room:update", room);
      }
    });

    socket.on("lobby:settingsUpdate", (settings: Partial<RoomSettings>) => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const partialSettingsSchema = roomSettingsSchema.partial();
      const parseResult = partialSettingsSchema.safeParse(settings);
      if (!parseResult.success) {
        socket.emit("error", "Invalid settings");
        return;
      }

      const room = gameState.updateSettings(playerData.roomId, playerData.playerId, parseResult.data);
      if (room) {
        io.to(playerData.roomId).emit("room:update", room);
      }
    });

    socket.on("lobby:start", () => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const room = gameState.startGame(playerData.roomId, playerData.playerId);
      if (room) {
        io.to(playerData.roomId).emit("room:update", room);
      } else {
        socket.emit("error", "Cannot start game - not enough players or not all ready");
      }
    });

    socket.on("round:setWord", (data: SetWordInput) => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const parseResult = setWordSchema.safeParse(data);
      if (!parseResult.success) {
        socket.emit("error", "Invalid word format: " + parseResult.error.errors[0]?.message);
        return;
      }

      const room = gameState.setWord(playerData.roomId, playerData.playerId, parseResult.data.category, parseResult.data.word);
      if (room) {
        io.to(playerData.roomId).emit("room:update", room);
      } else {
        socket.emit("error", "Invalid word or not authorized to set word");
      }
    });

    socket.on("guess:letter", (data: LetterGuessInput) => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const parseResult = letterGuessSchema.safeParse(data);
      if (!parseResult.success) {
        socket.emit("error", "Invalid letter");
        return;
      }

      const result = gameState.guessLetter(playerData.roomId, playerData.playerId, parseResult.data.letter);
      if (result) {
        io.to(playerData.roomId).emit("room:update", result.room);
        
        if (result.result === "not_your_turn") {
          socket.emit("error", "It's not your turn!");
        } else if (result.result === "already_guessed") {
          socket.emit("error", "That letter was already guessed!");
        }
      }
    });

    socket.on("guess:solve", (data: SolveGuessInput) => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const parseResult = solveGuessSchema.safeParse(data);
      if (!parseResult.success) {
        socket.emit("error", "Invalid guess");
        return;
      }

      const result = gameState.solveWord(playerData.roomId, playerData.playerId, parseResult.data.word);
      if (result) {
        io.to(playerData.roomId).emit("room:update", result.room);
        
        if (result.result === "not_your_turn") {
          socket.emit("error", "It's not your turn!");
        }
      }
    });

    socket.on("round:next", () => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const room = gameState.nextRound(playerData.roomId, playerData.playerId);
      if (room) {
        io.to(playerData.roomId).emit("room:update", room);
      }
    });

    socket.on("match:restart", () => {
      const playerData = socketToPlayer.get(socket.id);
      if (!playerData) return;

      const room = gameState.restartMatch(playerData.roomId, playerData.playerId);
      if (room) {
        io.to(playerData.roomId).emit("room:update", room);
      }
    });

    socket.on("room:leave", () => {
      handleDisconnect(socket, io);
    });

    socket.on("disconnect", () => {
      handleDisconnect(socket, io);
    });
  });

  setInterval(() => {
    gameState.cleanupEmptyRooms();
  }, 60000);
}

function handleDisconnect(socket: Socket, io: Server) {
  const playerData = socketToPlayer.get(socket.id);
  if (!playerData) return;

  console.log(`Client disconnected: ${socket.id}`);

  const result = gameState.leaveRoom(playerData.roomId, playerData.playerId);
  socketToPlayer.delete(socket.id);
  socket.leave(playerData.roomId);

  if (result.room) {
    io.to(playerData.roomId).emit("room:update", result.room);
  }
}
