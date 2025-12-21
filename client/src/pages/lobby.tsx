import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { PlayerAvatar } from "@/components/player-avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useGameContext } from "@/components/game-context";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Copy,
  Check,
  Play,
  LogOut,
  Settings,
  Users,
  QrCode,
  Clock,
  Heart,
  Hash,
  Bot,
  Zap,
  Tag,
} from "lucide-react";
import { PRESET_CATEGORIES, DIFFICULTIES } from "@shared/schema";
import { useState } from "react";

export default function LobbyPage() {
  const params = useParams<{ roomId: string }>();
  const [, navigate] = useLocation();
  const { room, playerId, isHost, toggleReady, updateSettings, startGame, leaveRoom, error, clearError } = useGameContext();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const roomUrl = `${window.location.origin}/join/${params.roomId}`;
  const currentPlayer = room?.players.find((p) => p.id === playerId);

  useEffect(() => {
    if (error) {
      toast({ title: error, variant: "destructive" });
      clearError();
    }
  }, [error, toast, clearError]);

  useEffect(() => {
    if (room?.status === "inRound") {
      navigate(`/game/${params.roomId}`);
    }
  }, [room?.status, params.roomId, navigate]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(roomUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Link copied to clipboard!" });
  };

  const handleLeave = () => {
    leaveRoom();
    navigate("/");
  };

  const canStart = () => {
    if (!room) return false;
    const isCoop = room.settings.mode === "coop";
    const minPlayers = isCoop ? 1 : 2;
    if (room.players.length < minPlayers) return false;
    
    const allReady = room.players.every((p) => p.isReady || p.isHost);
    return allReady;
  };

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-muted-foreground">Connecting to room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="lobby-page">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-50">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="font-mono text-lg px-3 py-1" data-testid="badge-room-code">
              {params.roomId}
            </Badge>
            <span className="text-muted-foreground hidden sm:inline">
              {room.players.length} / {room.settings.maxPlayers} players
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLeave}
              data-testid="button-leave-lobby"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="w-5 h-5" />
                  Share Room
                </CardTitle>
                <CardDescription>Scan QR code or share the link</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-center p-4 bg-white rounded-lg" data-testid="qr-code-container">
                  <QRCodeSVG
                    value={roomUrl}
                    size={200}
                    level="M"
                    includeMargin
                    data-testid="qr-code"
                  />
                </div>

                <div className="text-center">
                  <p className="text-3xl font-mono font-bold tracking-widest">
                    {params.roomId}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Room Code</p>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleCopy}
                  data-testid="button-copy-link"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2 text-emerald-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Invite Link
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Players ({room.players.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {room.players.map((player) => (
                    <div
                      key={player.id}
                      className={cn(
                        "flex items-center gap-3 p-2 rounded-lg",
                        player.id === playerId && "bg-accent"
                      )}
                    >
                      <PlayerAvatar
                        player={player}
                        size="md"
                        showCrown
                        showReady
                        showStatus
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {player.name}
                          {player.id === playerId && (
                            <span className="text-muted-foreground text-xs ml-1">(You)</span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {player.isHost ? "Host" : player.isReady ? "Ready" : "Not ready"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {isHost && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Game Settings
                  </CardTitle>
                  <CardDescription>Configure the game before starting</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Game Mode
                      </Label>
                      <Select
                        value={room.settings.mode}
                        onValueChange={(value: "1v1" | "group" | "coop") =>
                          updateSettings({
                            mode: value,
                            maxPlayers: value === "1v1" ? 2 : room.settings.maxPlayers,
                          })
                        }
                      >
                        <SelectTrigger data-testid="select-game-mode">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1v1">1v1 (Head-to-Head)</SelectItem>
                          <SelectItem value="group">Group (2-8 Players)</SelectItem>
                          <SelectItem value="coop">
                            <span className="flex items-center gap-1">
                              <Bot className="w-3 h-3" />
                              vs Computer
                            </span>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {room.settings.mode === "coop" && (
                      <>
                        <div className="space-y-2">
                          <Label className="flex items-center gap-2">
                            <Zap className="w-4 h-4" />
                            Difficulty
                          </Label>
                          <Select
                            value={room.settings.computerDifficulty || "medium"}
                            onValueChange={(value: "easy" | "medium" | "hard") =>
                              updateSettings({ computerDifficulty: value })
                            }
                          >
                            <SelectTrigger data-testid="select-difficulty">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="easy">Easy (Short words)</SelectItem>
                              <SelectItem value="medium">Medium (Moderate)</SelectItem>
                              <SelectItem value="hard">Hard (Long/Tricky)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label className="flex items-center gap-2">
                            <Tag className="w-4 h-4" />
                            Category
                          </Label>
                          <Select
                            value={room.settings.computerCategory || "random"}
                            onValueChange={(value: string) =>
                              updateSettings({ computerCategory: value === "random" ? undefined : value })
                            }
                          >
                            <SelectTrigger data-testid="select-category">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="random">Random Category</SelectItem>
                              {PRESET_CATEGORIES.map((cat) => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}

                    {room.settings.mode === "group" && (
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Max Players: {room.settings.maxPlayers}
                        </Label>
                        <Slider
                          value={[room.settings.maxPlayers]}
                          onValueChange={([value]) => updateSettings({ maxPlayers: value })}
                          min={2}
                          max={8}
                          step={1}
                          className="py-2"
                          data-testid="slider-max-players"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Heart className="w-4 h-4" />
                        Wrong Guesses: {room.settings.wrongGuessesAllowed}
                      </Label>
                      <Slider
                        value={[room.settings.wrongGuessesAllowed]}
                        onValueChange={([value]) => updateSettings({ wrongGuessesAllowed: value })}
                        min={4}
                        max={10}
                        step={1}
                        className="py-2"
                        data-testid="slider-wrong-guesses"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        <Hash className="w-4 h-4" />
                        Total Rounds: {room.settings.totalRounds}
                      </Label>
                      <Slider
                        value={[room.settings.totalRounds]}
                        onValueChange={([value]) => updateSettings({ totalRounds: value })}
                        min={1}
                        max={10}
                        step={1}
                        className="py-2"
                        data-testid="slider-total-rounds"
                      />
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Turn Timer
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Limit time for each guess
                        </p>
                      </div>
                      <Switch
                        checked={room.settings.turnTimerEnabled}
                        onCheckedChange={(checked) =>
                          updateSettings({ turnTimerEnabled: checked })
                        }
                        data-testid="switch-turn-timer"
                      />
                    </div>

                    {room.settings.turnTimerEnabled && (
                      <div className="space-y-2 pl-6">
                        <Label>Timer Duration: {room.settings.turnTimerSeconds}s</Label>
                        <Slider
                          value={[room.settings.turnTimerSeconds]}
                          onValueChange={([value]) =>
                            updateSettings({ turnTimerSeconds: value })
                          }
                          min={10}
                          max={60}
                          step={5}
                          className="py-2"
                          data-testid="slider-timer-duration"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-center sm:text-left">
                    {!currentPlayer?.isHost && (
                      <Button
                        variant={currentPlayer?.isReady ? "secondary" : "outline"}
                        onClick={toggleReady}
                        className="w-full sm:w-auto"
                        data-testid="button-toggle-ready"
                      >
                        {currentPlayer?.isReady ? (
                          <>
                            <Check className="w-4 h-4 mr-2 text-emerald-500" />
                            Ready!
                          </>
                        ) : (
                          "Click when Ready"
                        )}
                      </Button>
                    )}
                    {isHost && (
                      <p className="text-sm text-muted-foreground">
                        {canStart()
                          ? "All players ready! You can start the game."
                          : `Waiting for ${room.players.filter((p) => !p.isReady && !p.isHost).length} player(s) to be ready...`}
                      </p>
                    )}
                  </div>

                  {isHost && (
                    <Button
                      size="lg"
                      onClick={startGame}
                      disabled={!canStart()}
                      className="w-full sm:w-auto"
                      data-testid="button-start-game"
                    >
                      <Play className="w-5 h-5 mr-2" />
                      Start Game
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {!isHost && (
              <Card className="bg-muted/50">
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">
                    Waiting for the host to configure settings and start the game...
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
