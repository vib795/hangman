import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";
import { useGameContext } from "@/components/game-context";
import { useToast } from "@/hooks/use-toast";
import { Gamepad2, UserPlus } from "lucide-react";

export default function JoinPage() {
  const params = useParams<{ roomId: string }>();
  const [, navigate] = useLocation();
  const [playerName, setPlayerName] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const { joinRoom, room } = useGameContext();
  const { toast } = useToast();

  useEffect(() => {
    if (room) {
      navigate(`/lobby/${params.roomId}`);
    }
  }, [room, params.roomId, navigate]);

  const handleJoin = async () => {
    if (!playerName.trim()) {
      toast({ title: "Please enter your name", variant: "destructive" });
      return;
    }

    setIsJoining(true);
    try {
      await joinRoom(params.roomId!, playerName.trim());
      navigate(`/lobby/${params.roomId}`);
    } catch (error) {
      toast({ title: String(error), variant: "destructive" });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="absolute top-0 right-0 p-4">
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center p-4" data-testid="join-page">
        <Card className="w-full max-w-md animate-fade-in">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary rounded-2xl flex items-center justify-center">
              <Gamepad2 className="w-10 h-10 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Join Game</CardTitle>
            <CardDescription>
              Enter your name to join room{" "}
              <span className="font-mono font-bold">{params.roomId}</span>
            </CardDescription>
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
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                autoFocus
                data-testid="input-join-name"
              />
            </div>

            <Button
              size="lg"
              onClick={handleJoin}
              disabled={isJoining || !playerName.trim()}
              className="w-full"
              data-testid="button-join-game"
            >
              {isJoining ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary-foreground border-t-transparent" />
              ) : (
                <>
                  <UserPlus className="w-5 h-5 mr-2" />
                  Join Game
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              className="w-full"
              onClick={() => navigate("/")}
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
