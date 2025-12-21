import { z } from "zod";

export const PRESET_CATEGORIES = [
  "Movies",
  "TV Shows", 
  "Animals",
  "Countries",
  "Food & Drinks",
  "Sports",
  "Music",
  "Technology",
  "Famous People",
  "Books"
] as const;

export const PLAYER_COLORS = [
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#F59E0B", // Amber
  "#10B981", // Emerald
  "#3B82F6", // Blue
  "#EF4444", // Red
  "#06B6D4", // Cyan
  "#F97316", // Orange
] as const;

export type GameMode = "1v1" | "group" | "coop";
export type RoomStatus = "lobby" | "inRound" | "roundEnd" | "matchEnd";
export type Difficulty = "easy" | "medium" | "hard";

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export const playerSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(20),
  color: z.string(),
  isReady: z.boolean(),
  score: z.number(),
  isConnected: z.boolean(),
  isHost: z.boolean(),
});

export type Player = z.infer<typeof playerSchema>;

export const roomSettingsSchema = z.object({
  mode: z.enum(["1v1", "group", "coop"]),
  maxPlayers: z.number().min(2).max(8),
  wrongGuessesAllowed: z.number().min(4).max(10),
  turnTimerEnabled: z.boolean(),
  turnTimerSeconds: z.number().min(10).max(60),
  totalRounds: z.number().min(1).max(10),
  computerDifficulty: z.enum(["easy", "medium", "hard"]).optional(),
  computerCategory: z.string().optional(),
});

export type RoomSettings = z.infer<typeof roomSettingsSchema>;

export const roundSchema = z.object({
  setterId: z.string(),
  category: z.string(),
  secretWord: z.string().optional(),
  maskedWord: z.string(),
  revealedIndices: z.array(z.number()),
  wrongGuesses: z.number(),
  guessedLetters: z.array(z.string()),
  correctLetters: z.array(z.string()),
  wrongLetters: z.array(z.string()),
  turnOrder: z.array(z.string()),
  currentTurnIndex: z.number(),
  isComputerSetter: z.boolean().optional(),
  history: z.array(z.object({
    playerId: z.string(),
    playerName: z.string(),
    guess: z.string(),
    correct: z.boolean(),
  })),
});

export type Round = z.infer<typeof roundSchema>;

export const roomSchema = z.object({
  id: z.string(),
  hostId: z.string(),
  settings: roomSettingsSchema,
  players: z.array(playerSchema),
  status: z.enum(["lobby", "inRound", "roundEnd", "matchEnd"]),
  roundNumber: z.number(),
  currentRound: roundSchema.nullable(),
  roundWinner: z.enum(["guessers", "setter"]).nullable(),
  matchWinner: playerSchema.nullable(),
});

export type Room = z.infer<typeof roomSchema>;

export const setWordSchema = z.object({
  category: z.string().min(1).max(30),
  word: z.string()
    .min(3)
    .max(25)
    .regex(/^[a-zA-Z\s-]+$/, "Only letters, spaces, and hyphens allowed"),
});

export type SetWordInput = z.infer<typeof setWordSchema>;

export const letterGuessSchema = z.object({
  letter: z.string().length(1).regex(/^[a-zA-Z]$/),
});

export type LetterGuessInput = z.infer<typeof letterGuessSchema>;

export const solveGuessSchema = z.object({
  word: z.string().min(1),
});

export type SolveGuessInput = z.infer<typeof solveGuessSchema>;

export interface ClientRoom extends Omit<Room, 'currentRound'> {
  currentRound: Omit<Round, 'secretWord'> | null;
}

export interface GameState {
  room: ClientRoom | null;
  playerId: string | null;
  isWordSetter: boolean;
  isMyTurn: boolean;
  error: string | null;
}

export const users = {};
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
