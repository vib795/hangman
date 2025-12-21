import { cn } from "@/lib/utils";
import { Check, Crown, Wifi, WifiOff } from "lucide-react";
import type { Player } from "@shared/schema";

interface PlayerAvatarProps {
  player: Player;
  size?: "sm" | "md" | "lg";
  showStatus?: boolean;
  showCrown?: boolean;
  showReady?: boolean;
  isCurrentTurn?: boolean;
  isWordSetter?: boolean;
}

export function PlayerAvatar({
  player,
  size = "md",
  showStatus,
  showCrown,
  showReady,
  isCurrentTurn,
  isWordSetter,
}: PlayerAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-base",
  };

  const initial = player.name.charAt(0).toUpperCase();

  return (
    <div className="relative" data-testid={`player-avatar-${player.id}`}>
      <div
        className={cn(
          "rounded-full flex items-center justify-center font-bold text-white",
          "border-2 transition-all duration-200",
          sizeClasses[size],
          isCurrentTurn && "animate-pulse-glow ring-2 ring-primary ring-offset-2 ring-offset-background"
        )}
        style={{
          backgroundColor: player.color,
          borderColor: isCurrentTurn ? "hsl(var(--primary))" : player.color,
        }}
        data-testid={`player-avatar-circle-${player.id}`}
      >
        {initial}
      </div>

      {showCrown && player.isHost && (
        <Crown
          className={cn(
            "absolute -top-2 -right-2 text-amber-500 fill-amber-500",
            size === "sm" ? "w-3 h-3" : size === "md" ? "w-4 h-4" : "w-5 h-5"
          )}
        />
      )}

      {showReady && player.isReady && (
        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
          <Check className="w-3 h-3 text-white" />
        </div>
      )}

      {showStatus && (
        <div className={cn(
          "absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center",
          player.isConnected ? "bg-emerald-500" : "bg-muted"
        )}>
          {player.isConnected ? (
            <Wifi className="w-2.5 h-2.5 text-white" />
          ) : (
            <WifiOff className="w-2.5 h-2.5 text-muted-foreground" />
          )}
        </div>
      )}

      {isWordSetter && (
        <div className="absolute -top-1 -left-1 px-1.5 py-0.5 bg-primary text-primary-foreground text-[10px] font-semibold rounded-full">
          SET
        </div>
      )}
    </div>
  );
}
