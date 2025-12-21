import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useGameContext } from "@/components/game-context";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  Gamepad2,
  Trophy,
  Zap,
  ArrowRight,
  UserPlus,
  Sparkles,
  CircleDot,
  RotateCcw,
  Brain,
} from "lucide-react";

export default function LandingPage() {
  const [, navigate] = useLocation();
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const { createRoom, joinRoom } = useGameContext();
  const { toast } = useToast();

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      toast({ title: "Please enter your name", variant: "destructive" });
      return;
    }

    setIsCreating(true);
    try {
      const roomId = await createRoom(playerName.trim());
      navigate(`/lobby/${roomId}`);
    } catch (error) {
      toast({ title: String(error), variant: "destructive" });
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      toast({ title: "Please enter your name", variant: "destructive" });
      return;
    }
    if (!roomCode.trim()) {
      toast({ title: "Please enter a room code", variant: "destructive" });
      return;
    }

    setIsJoining(true);
    try {
      await joinRoom(roomCode.trim().toUpperCase(), playerName.trim());
      navigate(`/lobby/${roomCode.trim().toUpperCase()}`);
    } catch (error) {
      toast({ title: String(error), variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="landing-page">
      <header className="absolute top-0 right-0 p-4">
        <ThemeToggle />
      </header>

      <main className="container mx-auto px-4 py-8 md:py-16">
        <section className="min-h-[80vh] flex flex-col items-center justify-center text-center space-y-8">
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-center gap-3">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-primary rounded-2xl flex items-center justify-center">
                <Gamepad2 className="w-10 h-10 md:w-12 md:h-12 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Hangman <span className="text-primary">Party</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-md mx-auto">
              Real-time multiplayer word guessing. Challenge friends, set words, and guess together!
            </p>
          </div>

          <Card className="w-full max-w-md animate-slide-up" style={{ animationDelay: "100ms" }}>
            <CardHeader>
              <CardTitle className="text-xl">Start Playing</CardTitle>
              <CardDescription>Enter your name to create or join a game</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="playerName">Your Name</Label>
                <Input
                  id="playerName"
                  placeholder="Enter your name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={20}
                  className="text-center text-lg"
                  data-testid="input-player-name"
                />
              </div>

              <div className="grid gap-3">
                <Button
                  size="lg"
                  onClick={handleCreateRoom}
                  disabled={isCreating || !playerName.trim()}
                  className="w-full"
                  data-testid="button-create-room"
                >
                  {isCreating ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary-foreground border-t-transparent" />
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Create Room
                    </>
                  )}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">or join existing</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Room Code"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="text-center font-mono uppercase tracking-widest"
                    data-testid="input-room-code"
                  />
                  <Button
                    variant="outline"
                    onClick={handleJoinRoom}
                    disabled={isJoining || !playerName.trim() || !roomCode.trim()}
                    data-testid="button-join-room"
                  >
                    {isJoining ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-foreground border-t-transparent" />
                    ) : (
                      <>
                        <UserPlus className="w-5 h-5 mr-2" />
                        Join
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-2 text-muted-foreground animate-fade-in" style={{ animationDelay: "200ms" }}>
            <Zap className="w-4 h-4" />
            <span className="text-sm">No account needed. Just play!</span>
          </div>
        </section>

        <section className="py-16 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">How to Play</h2>
            <p className="text-muted-foreground">Simple rules, endless fun</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="text-center hover-elevate">
              <CardContent className="pt-6 space-y-4">
                <div className="w-14 h-14 mx-auto bg-primary/10 rounded-xl flex items-center justify-center">
                  <Users className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">1. Gather Friends</h3>
                <p className="text-muted-foreground">
                  Create a room and share the QR code or link. Supports 2-8 players!
                </p>
              </CardContent>
            </Card>

            <Card className="text-center hover-elevate">
              <CardContent className="pt-6 space-y-4">
                <div className="w-14 h-14 mx-auto bg-primary/10 rounded-xl flex items-center justify-center">
                  <Brain className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">2. Set & Guess</h3>
                <p className="text-muted-foreground">
                  One player sets a secret word, others take turns guessing letters.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center hover-elevate">
              <CardContent className="pt-6 space-y-4">
                <div className="w-14 h-14 mx-auto bg-primary/10 rounded-xl flex items-center justify-center">
                  <Trophy className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">3. Win Points</h3>
                <p className="text-muted-foreground">
                  Earn points for correct guesses. Most points after all rounds wins!
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="py-16 space-y-12 max-w-4xl mx-auto">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Game Rules</h2>
            <p className="text-muted-foreground">Everything you need to know</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-primary" />
                Game Modes
              </h3>

              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-4 flex items-start gap-4">
                    <Badge className="mt-1">1v1</Badge>
                    <div>
                      <p className="font-medium">Head-to-Head</p>
                      <p className="text-sm text-muted-foreground">
                        Two players alternate between setting words and guessing. Direct competition!
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-4 flex items-start gap-4">
                    <Badge className="mt-1">Group</Badge>
                    <div>
                      <p className="font-medium">Team Guessing (2-8 players)</p>
                      <p className="text-sm text-muted-foreground">
                        One Word Setter per round, everyone else guesses together taking turns.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-4 flex items-start gap-4">
                    <Badge variant="secondary" className="mt-1">vs Computer</Badge>
                    <div>
                      <p className="font-medium">Play Against Computer</p>
                      <p className="text-sm text-muted-foreground">
                        Computer picks words. Choose difficulty and category. Play solo or with friends!
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-primary" />
                Round Flow
              </h3>

              <div className="space-y-3">
                <div className="flex gap-3 items-start">
                  <CircleDot className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Word Setter</span> chooses a category and secret word
                  </p>
                </div>
                <div className="flex gap-3 items-start">
                  <CircleDot className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Guessers</span> take turns guessing one letter at a time
                  </p>
                </div>
                <div className="flex gap-3 items-start">
                  <CircleDot className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-muted-foreground">
                    Wrong guesses build the hangman (default: 6 allowed)
                  </p>
                </div>
                <div className="flex gap-3 items-start">
                  <CircleDot className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Guessers win</span> by revealing the word, <span className="font-medium text-foreground">Setter wins</span> if hangman completes
                  </p>
                </div>
                <div className="flex gap-3 items-start">
                  <CircleDot className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-muted-foreground">
                    Word Setter role rotates each round for fairness
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 text-center">
          <Button
            size="lg"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            data-testid="button-scroll-to-top"
          >
            Start Playing Now
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Hangman Party - A real-time multiplayer word game
        </div>
      </footer>
    </div>
  );
}
