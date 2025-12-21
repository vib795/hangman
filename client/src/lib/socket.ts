import { io, Socket } from "socket.io-client";
import type { ClientRoom, RoomSettings, SetWordInput } from "@shared/schema";

type RoomUpdateCallback = (room: ClientRoom) => void;
type ErrorCallback = (error: string) => void;
type ConnectedCallback = (playerId: string) => void;

class SocketManager {
  private socket: Socket | null = null;
  private roomUpdateCallbacks: RoomUpdateCallback[] = [];
  private errorCallbacks: ErrorCallback[] = [];
  private connectedCallbacks: ConnectedCallback[] = [];

  connect() {
    if (this.socket?.connected) return;

    this.socket = io({
      transports: ["websocket", "polling"],
    });

    this.socket.on("connect", () => {
      console.log("Connected to server");
    });

    this.socket.on("room:update", (room: ClientRoom) => {
      this.roomUpdateCallbacks.forEach((cb) => cb(room));
    });

    this.socket.on("error", (error: string) => {
      this.errorCallbacks.forEach((cb) => cb(error));
    });

    this.socket.on("connected", (playerId: string) => {
      this.connectedCallbacks.forEach((cb) => cb(playerId));
    });

    this.socket.on("disconnect", () => {
      console.log("Disconnected from server");
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  onRoomUpdate(callback: RoomUpdateCallback) {
    this.roomUpdateCallbacks.push(callback);
    return () => {
      this.roomUpdateCallbacks = this.roomUpdateCallbacks.filter((cb) => cb !== callback);
    };
  }

  onError(callback: ErrorCallback) {
    this.errorCallbacks.push(callback);
    return () => {
      this.errorCallbacks = this.errorCallbacks.filter((cb) => cb !== callback);
    };
  }

  onConnected(callback: ConnectedCallback) {
    this.connectedCallbacks.push(callback);
    return () => {
      this.connectedCallbacks = this.connectedCallbacks.filter((cb) => cb !== callback);
    };
  }

  createRoom(playerName: string): Promise<{ roomId: string; playerId: string }> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject("Not connected");
        return;
      }
      this.socket.emit("room:create", { playerName }, (response: { success: boolean; roomId?: string; playerId?: string; error?: string }) => {
        if (response.success && response.roomId && response.playerId) {
          resolve({ roomId: response.roomId, playerId: response.playerId });
        } else {
          reject(response.error || "Failed to create room");
        }
      });
    });
  }

  joinRoom(roomId: string, playerName: string): Promise<{ playerId: string }> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject("Not connected");
        return;
      }
      this.socket.emit("room:join", { roomId, playerName }, (response: { success: boolean; playerId?: string; error?: string }) => {
        if (response.success && response.playerId) {
          resolve({ playerId: response.playerId });
        } else {
          reject(response.error || "Failed to join room");
        }
      });
    });
  }

  toggleReady() {
    this.socket?.emit("lobby:readyToggle");
  }

  updateSettings(settings: Partial<RoomSettings>) {
    this.socket?.emit("lobby:settingsUpdate", settings);
  }

  startGame() {
    this.socket?.emit("lobby:start");
  }

  setWord(input: SetWordInput) {
    this.socket?.emit("round:setWord", input);
  }

  guessLetter(letter: string) {
    this.socket?.emit("guess:letter", { letter: letter.toUpperCase() });
  }

  solveWord(word: string) {
    this.socket?.emit("guess:solve", { word });
  }

  nextRound() {
    this.socket?.emit("round:next");
  }

  restartMatch() {
    this.socket?.emit("match:restart");
  }

  leaveRoom() {
    this.socket?.emit("room:leave");
  }
}

export const socketManager = new SocketManager();
