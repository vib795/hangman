import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayerAvatar } from "./player-avatar";
import { cn } from "@/lib/utils";
import type { Player } from "@shared/schema";
import { Trophy } from "lucide-react";

interface ScoreboardProps {
  players: Player[];
  currentPlayerId: string | null;
  currentTurnPlayerId?: string | null;
  wordSetterId?: string | null;
  compact?: boolean;
}

export function Scoreboard({
  players,
  currentPlayerId,
  currentTurnPlayerId,
  wordSetterId,
  compact,
}: ScoreboardProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2 justify-center">
        {sortedPlayers.map((player, index) => (
          <div
            key={player.id}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg",
              "bg-card border border-card-border",
              player.id === currentPlayerId && "ring-2 ring-primary"
            )}
          >
            {index === 0 && player.score > 0 && (
              <Trophy className="w-3 h-3 text-amber-500" />
            )}
            <PlayerAvatar
              player={player}
              size="sm"
              isCurrentTurn={player.id === currentTurnPlayerId}
              isWordSetter={player.id === wordSetterId}
            />
            <span className="text-sm font-medium truncate max-w-[80px]">
              {player.name}
            </span>
            <Badge variant="secondary" className="text-xs">
              {player.score}
            </Badge>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Card data-testid="scoreboard">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          Scoreboard
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {sortedPlayers.map((player, index) => (
          <div
            key={player.id}
            className={cn(
              "flex items-center gap-3 p-2 rounded-lg transition-colors",
              player.id === currentPlayerId && "bg-accent",
              player.id === currentTurnPlayerId && "bg-primary/10"
            )}
          >
            <span className="w-6 text-center font-bold text-muted-foreground">
              #{index + 1}
            </span>
            <PlayerAvatar
              player={player}
              size="sm"
              showStatus
              isCurrentTurn={player.id === currentTurnPlayerId}
              isWordSetter={player.id === wordSetterId}
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">
                {player.name}
                {player.id === currentPlayerId && (
                  <span className="text-muted-foreground text-xs ml-1">(You)</span>
                )}
              </p>
            </div>
            <div className="font-bold text-lg">{player.score}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
