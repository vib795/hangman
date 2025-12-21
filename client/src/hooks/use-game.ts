import { useState, useEffect, useCallback } from "react";
import { socketManager } from "@/lib/socket";
import type { ClientRoom, GameState } from "@shared/schema";

export function useGame() {
  const [gameState, setGameState] = useState<GameState>({
    room: null,
    playerId: null,
    isWordSetter: false,
    isMyTurn: false,
    error: null,
  });

  useEffect(() => {
    socketManager.connect();

    const unsubRoom = socketManager.onRoomUpdate((room: ClientRoom) => {
      setGameState((prev) => {
        const isWordSetter = room.currentRound?.setterId === prev.playerId;
        const isMyTurn =
          room.status === "inRound" &&
          !isWordSetter &&
          room.currentRound?.turnOrder[room.currentRound?.currentTurnIndex] === prev.playerId;

        return {
          ...prev,
          room,
          isWordSetter,
          isMyTurn,
          error: null,
        };
      });
    });

    const unsubError = socketManager.onError((error: string) => {
      setGameState((prev) => ({ ...prev, error }));
    });

    const unsubConnected = socketManager.onConnected((playerId: string) => {
      setGameState((prev) => ({ ...prev, playerId }));
    });

    return () => {
      unsubRoom();
      unsubError();
      unsubConnected();
    };
  }, []);

  const createRoom = useCallback(async (playerName: string) => {
    try {
      const { roomId, playerId } = await socketManager.createRoom(playerName);
      setGameState((prev) => ({ ...prev, playerId }));
      return roomId;
    } catch (error) {
      setGameState((prev) => ({ ...prev, error: String(error) }));
      throw error;
    }
  }, []);

  const joinRoom = useCallback(async (roomId: string, playerName: string) => {
    try {
      const { playerId } = await socketManager.joinRoom(roomId, playerName);
      setGameState((prev) => ({ ...prev, playerId }));
    } catch (error) {
      setGameState((prev) => ({ ...prev, error: String(error) }));
      throw error;
    }
  }, []);

  const toggleReady = useCallback(() => {
    socketManager.toggleReady();
  }, []);

  const updateSettings = useCallback((settings: Parameters<typeof socketManager.updateSettings>[0]) => {
    socketManager.updateSettings(settings);
  }, []);

  const startGame = useCallback(() => {
    socketManager.startGame();
  }, []);

  const setWord = useCallback((category: string, word: string) => {
    socketManager.setWord({ category, word });
  }, []);

  const guessLetter = useCallback((letter: string) => {
    socketManager.guessLetter(letter);
  }, []);

  const solveWord = useCallback((word: string) => {
    socketManager.solveWord(word);
  }, []);

  const nextRound = useCallback(() => {
    socketManager.nextRound();
  }, []);

  const restartMatch = useCallback(() => {
    socketManager.restartMatch();
  }, []);

  const leaveRoom = useCallback(() => {
    socketManager.leaveRoom();
    setGameState({
      room: null,
      playerId: null,
      isWordSetter: false,
      isMyTurn: false,
      error: null,
    });
  }, []);

  const clearError = useCallback(() => {
    setGameState((prev) => ({ ...prev, error: null }));
  }, []);

  const currentPlayer = gameState.room?.players.find((p) => p.id === gameState.playerId);
  const isHost = currentPlayer?.isHost ?? false;

  return {
    ...gameState,
    currentPlayer,
    isHost,
    createRoom,
    joinRoom,
    toggleReady,
    updateSettings,
    startGame,
    setWord,
    guessLetter,
    solveWord,
    nextRound,
    restartMatch,
    leaveRoom,
    clearError,
  };
}
