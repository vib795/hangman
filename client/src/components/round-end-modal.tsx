import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlayerAvatar } from "./player-avatar";
import { Trophy, XCircle, ArrowRight, RotateCcw, Bot } from "lucide-react";
import type { Player, Round } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RoundEndModalProps {
  open: boolean;
  winner: "guessers" | "setter" | null;
  secretWord: string;
  round: Round | null;
  players: Player[];
  setterId: string;
  isHost: boolean;
  roundNumber: number;
  totalRounds: number;
  onNextRound: () => void;
  isComputerSetter?: boolean;
}

export function RoundEndModal({
  open,
  winner,
  secretWord,
  round,
  players,
  setterId,
  isHost,
  roundNumber,
  totalRounds,
  onNextRound,
  isComputerSetter = false,
}: RoundEndModalProps) {
  const setter = isComputerSetter ? null : players.find((p) => p.id === setterId);
  const guessersWon = winner === "guessers";
  const isLastRound = roundNumber >= totalRounds;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md [&>button]:hidden" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2 text-2xl">
            {guessersWon ? (
              <>
                <Trophy className="w-8 h-8 text-amber-500 animate-bounce-in" />
                <span className="text-emerald-600 dark:text-emerald-400">Guessers Win!</span>
              </>
            ) : (
              <>
                <XCircle className="w-8 h-8 text-destructive animate-bounce-in" />
                <span className="text-destructive">Word Setter Wins!</span>
              </>
            )}
          </DialogTitle>
          <DialogDescription className="text-center">
            Round {roundNumber} of {totalRounds} complete
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">The word was</p>
            <p className="text-3xl font-bold font-mono uppercase tracking-widest text-primary animate-fade-in">
              {secretWord}
            </p>
          </div>

          {isComputerSetter ? (
            <div className="flex items-center justify-center gap-3 p-3 bg-muted/50 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <Bot className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-medium">Computer</span>
              <Badge variant={guessersWon ? "default" : "destructive"} className="ml-auto">
                {guessersWon ? "You Won!" : "Computer Wins"}
              </Badge>
            </div>
          ) : setter && (
            <div className="flex items-center justify-center gap-3 p-3 bg-muted/50 rounded-lg">
              <PlayerAvatar player={setter} size="sm" />
              <span className="font-medium">{setter.name}</span>
              <Badge variant={guessersWon ? "secondary" : "default"} className="ml-auto">
                {guessersWon ? "Lost" : "+10 pts"}
              </Badge>
            </div>
          )}

          {round?.history && round.history.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Guess History</p>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {round.history.map((entry, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded text-sm",
                      entry.correct ? "bg-emerald-500/10" : "bg-destructive/10"
                    )}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <span className="font-medium truncate">{entry.playerName}</span>
                    <span className="text-muted-foreground">guessed</span>
                    <span className="font-mono font-bold uppercase">{entry.guess}</span>
                    <span className={cn(
                      "ml-auto",
                      entry.correct ? "text-emerald-600" : "text-destructive"
                    )}>
                      {entry.correct ? "Correct" : "Wrong"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isHost && (
            <Button
              onClick={onNextRound}
              className="w-full"
              size="lg"
              data-testid="button-next-round"
            >
              {isLastRound ? (
                <>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  View Final Results
                </>
              ) : (
                <>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Next Round
                </>
              )}
            </Button>
          )}

          {!isHost && (
            <p className="text-center text-sm text-muted-foreground animate-pulse">
              Waiting for host to continue...
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
