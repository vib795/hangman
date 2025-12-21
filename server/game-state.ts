import { randomBytes } from "crypto";
import type {
  Room,
  Player,
  Round,
  RoomSettings,
  ClientRoom,
  Difficulty,
} from "@shared/schema";
import { PLAYER_COLORS, PRESET_CATEGORIES } from "@shared/schema";
import { getRandomWord, clearRoomWordHistory } from "./word-bank";

const rooms = new Map<string, Room>();

function generateRoomId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  const bytes = randomBytes(6);
  for (let i = 0; i < 6; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

function generatePlayerId(): string {
  return randomBytes(16).toString("hex");
}

function getNextColor(players: Player[]): string {
  const usedColors = players.map((p) => p.color);
  const available = PLAYER_COLORS.filter((c) => !usedColors.includes(c));
  return available[0] || PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)];
}

function maskWord(word: string): string {
  return word
    .split("")
    .map((char) => (char === " " || char === "-" ? char : "_"))
    .join("");
}

function sanitizeRoomForClient(room: Room): ClientRoom {
  const { currentRound, ...rest } = room;
  
  if (!currentRound) {
    return { ...rest, currentRound: null };
  }

  const { secretWord, ...roundRest } = currentRound;
  return { ...rest, currentRound: roundRest };
}

export function createRoom(playerName: string): { room: ClientRoom; playerId: string; roomId: string } {
  const roomId = generateRoomId();
  const playerId = generatePlayerId();

  const player: Player = {
    id: playerId,
    name: playerName,
    color: PLAYER_COLORS[0],
    isReady: true,
    score: 0,
    isConnected: true,
    isHost: true,
  };

  const settings: RoomSettings = {
    mode: "group",
    maxPlayers: 8,
    wrongGuessesAllowed: 6,
    turnTimerEnabled: false,
    turnTimerSeconds: 30,
    totalRounds: 3,
  };

  const room: Room = {
    id: roomId,
    hostId: playerId,
    settings,
    players: [player],
    status: "lobby",
    roundNumber: 0,
    currentRound: null,
    roundWinner: null,
    matchWinner: null,
  };

  rooms.set(roomId, room);
  return { room: sanitizeRoomForClient(room), playerId, roomId };
}

export function joinRoom(roomId: string, playerName: string): { room: ClientRoom; playerId: string } | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (room.status !== "lobby") return null;
  if (room.players.length >= room.settings.maxPlayers) return null;

  const existingPlayer = room.players.find(
    (p) => p.name.toLowerCase() === playerName.toLowerCase() && !p.isConnected
  );
  
  if (existingPlayer) {
    existingPlayer.isConnected = true;
    return { room: sanitizeRoomForClient(room), playerId: existingPlayer.id };
  }

  const playerId = generatePlayerId();
  const player: Player = {
    id: playerId,
    name: playerName,
    color: getNextColor(room.players),
    isReady: false,
    score: 0,
    isConnected: true,
    isHost: false,
  };

  room.players.push(player);
  return { room: sanitizeRoomForClient(room), playerId };
}

export function getRoom(roomId: string): ClientRoom | null {
  const room = rooms.get(roomId);
  return room ? sanitizeRoomForClient(room) : null;
}

export function getFullRoom(roomId: string): Room | null {
  return rooms.get(roomId) || null;
}

export function toggleReady(roomId: string, playerId: string): ClientRoom | null {
  const room = rooms.get(roomId);
  if (!room) return null;

  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.isHost) return null;

  player.isReady = !player.isReady;
  return sanitizeRoomForClient(room);
}

export function updateSettings(roomId: string, playerId: string, settings: Partial<RoomSettings>): ClientRoom | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (room.hostId !== playerId) return null;
  if (room.status !== "lobby") return null;

  room.settings = { ...room.settings, ...settings };

  if (room.settings.mode === "1v1") {
    room.settings.maxPlayers = 2;
  }

  return sanitizeRoomForClient(room);
}

export function startGame(roomId: string, playerId: string): ClientRoom | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (room.hostId !== playerId) return null;
  if (room.status !== "lobby") return null;

  const isCoop = room.settings.mode === "coop";
  const minPlayers = isCoop ? 1 : 2;
  if (room.players.length < minPlayers) return null;

  room.status = "inRound";
  room.roundNumber = 1;

  if (isCoop) {
    const difficulty = room.settings.computerDifficulty || "medium";
    const category = room.settings.computerCategory || PRESET_CATEGORIES[Math.floor(Math.random() * PRESET_CATEGORIES.length)];
    const { word, category: selectedCategory } = getRandomWord(category, difficulty, roomId);

    room.currentRound = {
      setterId: "computer",
      category: selectedCategory,
      secretWord: word,
      maskedWord: maskWord(word),
      revealedIndices: [],
      wrongGuesses: 0,
      guessedLetters: [],
      correctLetters: [],
      wrongLetters: [],
      turnOrder: room.players.map((p) => p.id),
      currentTurnIndex: 0,
      isComputerSetter: true,
      history: [],
    };
  } else {
    const setterId = room.players[0].id;
    const guessers = room.players.filter((p) => p.id !== setterId);

    room.currentRound = {
      setterId,
      category: "",
      secretWord: "",
      maskedWord: "",
      revealedIndices: [],
      wrongGuesses: 0,
      guessedLetters: [],
      correctLetters: [],
      wrongLetters: [],
      turnOrder: guessers.map((p) => p.id),
      currentTurnIndex: 0,
      isComputerSetter: false,
      history: [],
    };
  }

  return sanitizeRoomForClient(room);
}

export function setWord(roomId: string, playerId: string, category: string, word: string): ClientRoom | null {
  const room = rooms.get(roomId);
  if (!room || !room.currentRound) return null;
  if (room.currentRound.setterId !== playerId) return null;
  if (room.currentRound.secretWord) return null;

  const cleanWord = word.trim().toUpperCase();
  if (cleanWord.length < 3 || cleanWord.length > 25) return null;
  if (!/^[A-Z\s-]+$/.test(cleanWord)) return null;

  room.currentRound.category = category;
  room.currentRound.secretWord = cleanWord;
  room.currentRound.maskedWord = maskWord(cleanWord);

  return sanitizeRoomForClient(room);
}

export function guessLetter(roomId: string, playerId: string, letter: string): { room: ClientRoom; result: "correct" | "wrong" | "already_guessed" | "not_your_turn" | "game_over" } | null {
  const room = rooms.get(roomId);
  if (!room || !room.currentRound) return null;

  const round = room.currentRound;
  if (round.setterId === playerId) return null;
  
  const currentTurnPlayerId = round.turnOrder[round.currentTurnIndex];
  if (currentTurnPlayerId !== playerId) {
    return { room: sanitizeRoomForClient(room), result: "not_your_turn" };
  }

  const upperLetter = letter.toUpperCase();
  if (round.guessedLetters.includes(upperLetter)) {
    return { room: sanitizeRoomForClient(room), result: "already_guessed" };
  }

  round.guessedLetters.push(upperLetter);

  const secretWord = round.secretWord!;
  const isCorrect = secretWord.includes(upperLetter);
  const playerName = room.players.find((p) => p.id === playerId)?.name || "Unknown";

  round.history.push({
    playerId,
    playerName,
    guess: upperLetter,
    correct: isCorrect,
  });

  if (isCorrect) {
    round.correctLetters.push(upperLetter);
    
    secretWord.split("").forEach((char, index) => {
      if (char === upperLetter && !round.revealedIndices.includes(index)) {
        round.revealedIndices.push(index);
      }
    });

    const masked = round.maskedWord.split("");
    secretWord.split("").forEach((char, index) => {
      if (char === upperLetter) {
        masked[index] = char;
      }
    });
    round.maskedWord = masked.join("");

    const player = room.players.find((p) => p.id === playerId);
    if (player) {
      player.score += 2;
    }

    if (!round.maskedWord.includes("_")) {
      return endRound(room, "guessers");
    }
  } else {
    round.wrongLetters.push(upperLetter);
    round.wrongGuesses++;

    if (round.wrongGuesses >= room.settings.wrongGuessesAllowed) {
      return endRound(room, "setter");
    }
  }

  round.currentTurnIndex = (round.currentTurnIndex + 1) % round.turnOrder.length;

  return { room: sanitizeRoomForClient(room), result: isCorrect ? "correct" : "wrong" };
}

export function solveWord(roomId: string, playerId: string, guess: string): { room: ClientRoom; result: "correct" | "wrong" | "not_your_turn" } | null {
  const room = rooms.get(roomId);
  if (!room || !room.currentRound) return null;

  const round = room.currentRound;
  if (round.setterId === playerId) return null;

  const currentTurnPlayerId = round.turnOrder[round.currentTurnIndex];
  if (currentTurnPlayerId !== playerId) {
    return { room: sanitizeRoomForClient(room), result: "not_your_turn" };
  }

  const cleanGuess = guess.trim().toUpperCase();
  const secretWord = round.secretWord!;
  const playerName = room.players.find((p) => p.id === playerId)?.name || "Unknown";

  round.history.push({
    playerId,
    playerName,
    guess: `"${cleanGuess}"`,
    correct: cleanGuess === secretWord,
  });

  if (cleanGuess === secretWord) {
    const player = room.players.find((p) => p.id === playerId);
    if (player) {
      player.score += 10;
    }

    round.maskedWord = secretWord;
    round.revealedIndices = secretWord.split("").map((_, i) => i).filter((i) => secretWord[i] !== " " && secretWord[i] !== "-");
    
    return endRound(room, "guessers");
  } else {
    round.wrongGuesses++;
    
    if (round.wrongGuesses >= room.settings.wrongGuessesAllowed) {
      return endRound(room, "setter");
    }

    round.currentTurnIndex = (round.currentTurnIndex + 1) % round.turnOrder.length;
    return { room: sanitizeRoomForClient(room), result: "wrong" };
  }
}

function endRound(room: Room, winner: "guessers" | "setter"): { room: ClientRoom; result: "game_over" } {
  room.status = "roundEnd";
  room.roundWinner = winner;

  if (room.currentRound) {
    room.currentRound.maskedWord = room.currentRound.secretWord!;
  }

  const isCoop = room.settings.mode === "coop";

  if (winner === "guessers") {
    room.players.forEach((p) => {
      if (isCoop || p.id !== room.currentRound?.setterId) {
        p.score += 5;
      }
    });
  } else {
    if (!isCoop) {
      const setter = room.players.find((p) => p.id === room.currentRound?.setterId);
      if (setter) {
        setter.score += 10;
      }
    }
  }

  return { room: sanitizeRoomForClient(room), result: "game_over" };
}

export function nextRound(roomId: string, playerId: string): ClientRoom | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (room.hostId !== playerId) return null;
  if (room.status !== "roundEnd") return null;

  if (room.roundNumber >= room.settings.totalRounds) {
    room.status = "matchEnd";
    const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
    room.matchWinner = sortedPlayers[0] || null;
    return sanitizeRoomForClient(room);
  }

  room.roundNumber++;
  room.status = "inRound";
  room.roundWinner = null;

  const isCoop = room.settings.mode === "coop";

  if (isCoop) {
    const difficulty = room.settings.computerDifficulty || "medium";
    const category = room.settings.computerCategory || PRESET_CATEGORIES[Math.floor(Math.random() * PRESET_CATEGORIES.length)];
    const { word, category: selectedCategory } = getRandomWord(category, difficulty, roomId);

    room.currentRound = {
      setterId: "computer",
      category: selectedCategory,
      secretWord: word,
      maskedWord: maskWord(word),
      revealedIndices: [],
      wrongGuesses: 0,
      guessedLetters: [],
      correctLetters: [],
      wrongLetters: [],
      turnOrder: room.players.map((p) => p.id),
      currentTurnIndex: 0,
      isComputerSetter: true,
      history: [],
    };
  } else {
    const currentSetterIndex = room.players.findIndex(
      (p) => p.id === room.currentRound?.setterId
    );
    const nextSetterIndex = (currentSetterIndex + 1) % room.players.length;
    const setterId = room.players[nextSetterIndex].id;
    const guessers = room.players.filter((p) => p.id !== setterId);

    room.currentRound = {
      setterId,
      category: "",
      secretWord: "",
      maskedWord: "",
      revealedIndices: [],
      wrongGuesses: 0,
      guessedLetters: [],
      correctLetters: [],
      wrongLetters: [],
      turnOrder: guessers.map((p) => p.id),
      currentTurnIndex: 0,
      isComputerSetter: false,
      history: [],
    };
  }

  return sanitizeRoomForClient(room);
}

export function restartMatch(roomId: string, playerId: string): ClientRoom | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (room.hostId !== playerId) return null;
  if (room.status !== "matchEnd") return null;

  room.players.forEach((p) => {
    p.score = 0;
    p.isReady = p.isHost;
  });

  room.status = "lobby";
  room.roundNumber = 0;
  room.currentRound = null;
  room.roundWinner = null;
  room.matchWinner = null;

  clearRoomWordHistory(roomId);

  return sanitizeRoomForClient(room);
}

export function leaveRoom(roomId: string, playerId: string): { room: ClientRoom | null; deleted: boolean } {
  const room = rooms.get(roomId);
  if (!room) return { room: null, deleted: false };

  const playerIndex = room.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) return { room: sanitizeRoomForClient(room), deleted: false };

  room.players.splice(playerIndex, 1);

  if (room.players.length === 0) {
    rooms.delete(roomId);
    return { room: null, deleted: true };
  }

  if (room.hostId === playerId) {
    room.hostId = room.players[0].id;
    room.players[0].isHost = true;
  }

  if (room.currentRound) {
    const round = room.currentRound;
    
    if (round.setterId === playerId) {
      return endRound(room, "guessers");
    }

    round.turnOrder = round.turnOrder.filter((id) => id !== playerId);
    if (round.turnOrder.length === 0) {
      return endRound(room, "setter");
    }
    if (round.currentTurnIndex >= round.turnOrder.length) {
      round.currentTurnIndex = 0;
    }
  }

  return { room: sanitizeRoomForClient(room), deleted: false };
}

export function disconnectPlayer(roomId: string, playerId: string): ClientRoom | null {
  const room = rooms.get(roomId);
  if (!room) return null;

  const player = room.players.find((p) => p.id === playerId);
  if (player) {
    player.isConnected = false;
  }

  return sanitizeRoomForClient(room);
}

export function cleanupEmptyRooms(): void {
  for (const [roomId, room] of rooms) {
    const hasConnectedPlayers = room.players.some((p) => p.isConnected);
    if (!hasConnectedPlayers) {
      rooms.delete(roomId);
    }
  }
}
