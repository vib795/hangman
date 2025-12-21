import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlayerAvatar } from "./player-avatar";
import { Trophy, Medal, RotateCcw, Home } from "lucide-react";
import type { Player } from "@shared/schema";
import { cn } from "@/lib/utils";

interface MatchEndModalProps {
  open: boolean;
  players: Player[];
  isHost: boolean;
  onRestart: () => void;
  onLeave: () => void;
}

export function MatchEndModal({
  open,
  players,
  isHost,
  onRestart,
  onLeave,
}: MatchEndModalProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];

  const getMedalColor = (index: number) => {
    switch (index) {
      case 0: return "text-amber-500";
      case 1: return "text-slate-400";
      case 2: return "text-amber-700";
      default: return "text-muted-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md [&>button]:hidden" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex flex-col items-center gap-2 text-2xl pb-2">
            <Trophy className="w-16 h-16 text-amber-500 animate-bounce-in" />
            <span>Match Complete!</span>
          </DialogTitle>
          <DialogDescription className="text-center">
            {winner && (
              <span className="text-lg">
                <span className="font-semibold" style={{ color: winner.color }}>
                  {winner.name}
                </span>{" "}
                wins with {winner.score} points!
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground text-center">
              Final Standings
            </p>
            <div className="space-y-2">
              {sortedPlayers.map((player, index) => (
                <div
                  key={player.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg transition-all animate-fade-in",
                    index === 0 && "bg-amber-500/10 border border-amber-500/30"
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-8 flex items-center justify-center">
                    {index < 3 ? (
                      <Medal className={cn("w-6 h-6", getMedalColor(index))} />
                    ) : (
                      <span className="text-lg font-bold text-muted-foreground">
                        #{index + 1}
                      </span>
                    )}
                  </div>
                  <PlayerAvatar player={player} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{player.name}</p>
                  </div>
                  <div className="text-2xl font-bold">{player.score}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onLeave}
              className="flex-1"
              data-testid="button-leave-game"
            >
              <Home className="w-4 h-4 mr-2" />
              Leave
            </Button>
            {isHost && (
              <Button
                onClick={onRestart}
                className="flex-1"
                data-testid="button-restart-match"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Play Again
              </Button>
            )}
          </div>

          {!isHost && (
            <p className="text-center text-sm text-muted-foreground">
              Waiting for host to restart or leave...
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
