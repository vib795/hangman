import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { HangmanDrawing } from "@/components/hangman-drawing";
import { WordDisplay } from "@/components/word-display";
import { LetterKeyboard } from "@/components/letter-keyboard";
import { PlayerAvatar } from "@/components/player-avatar";
import { Scoreboard } from "@/components/scoreboard";
import { ThemeToggle } from "@/components/theme-toggle";
import { WordSetterModal } from "@/components/word-setter-modal";
import { RoundEndModal } from "@/components/round-end-modal";
import { MatchEndModal } from "@/components/match-end-modal";
import { SolveModal } from "@/components/solve-modal";
import { useGameContext } from "@/components/game-context";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  LogOut,
  Lightbulb,
  Tag,
  Heart,
  AlertCircle,
} from "lucide-react";

export default function GamePage() {
  const params = useParams<{ roomId: string }>();
  const [, navigate] = useLocation();
  const {
    room,
    playerId,
    isHost,
    isWordSetter,
    isMyTurn,
    setWord,
    guessLetter,
    solveWord,
    nextRound,
    restartMatch,
    leaveRoom,
    error,
    clearError,
  } = useGameContext();
  const { toast } = useToast();
  const [showSolveModal, setShowSolveModal] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [lastRevealedIndices, setLastRevealedIndices] = useState<number[]>([]);
  const [secretWord, setSecretWord] = useState("");
  const [roundEndDismissed, setRoundEndDismissed] = useState(false);
  const [matchEndDismissed, setMatchEndDismissed] = useState(false);

  // Reset dismissed state when game status changes
  useEffect(() => {
    if (room?.status === "inRound") {
      setRoundEndDismissed(false);
      setMatchEndDismissed(false);
    }
  }, [room?.status]);

  useEffect(() => {
    if (error) {
      toast({ title: error, variant: "destructive" });
      clearError();
    }
  }, [error, toast, clearError]);

  useEffect(() => {
    if (!room) {
      navigate("/");
      return;
    }
    if (room.status === "lobby") {
      navigate(`/lobby/${params.roomId}`);
    }
  }, [room, room?.status, params.roomId, navigate]);

  useEffect(() => {
    if (room?.currentRound?.revealedIndices) {
      const newIndices = room.currentRound.revealedIndices.filter(
        (i) => !lastRevealedIndices.includes(i)
      );
      if (newIndices.length > 0) {
        setLastRevealedIndices(room.currentRound.revealedIndices);
      }
    }
  }, [room?.currentRound?.revealedIndices, lastRevealedIndices]);

  useEffect(() => {
    if (room?.currentRound?.wrongGuesses !== undefined) {
      const prevWrong = lastRevealedIndices.length > 0 ? room.currentRound.wrongLetters.length - 1 : 0;
      if (room.currentRound.wrongGuesses > 0 && room.currentRound.wrongGuesses > prevWrong) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      }
    }
  }, [room?.currentRound?.wrongGuesses]);

  const handleLeave = () => {
    leaveRoom();
    navigate("/");
  };

  const handleSetWord = (category: string, word: string) => {
    setSecretWord(word);
    setWord(category, word);
  };

  const handleGuess = (letter: string) => {
    guessLetter(letter);
  };

  const handleSolve = (word: string) => {
    solveWord(word);
  };

  // Keyboard support for letter guessing
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only handle single letter keys
      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        // Don't trigger if user is typing in an input field
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
          return;
        }
        // Only allow guessing if it's the player's turn and game is in progress
        if (isMyTurn && room?.status === "inRound" && room.currentRound?.category) {
          const letter = e.key.toUpperCase();
          // Check if letter hasn't been guessed yet
          if (!room.currentRound.guessedLetters.includes(letter)) {
            handleGuess(letter);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isMyTurn, room?.status, room?.currentRound?.category, room?.currentRound?.guessedLetters]);

  if (!room || !room.currentRound) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-muted-foreground">Loading game...</p>
        </div>
      </div>
    );
  }

  const round = room.currentRound;
  const isCoop = room.settings.mode === "coop";
  const isComputerSetter = round.isComputerSetter || round.setterId === "computer";
  const setter = isComputerSetter ? null : room.players.find((p) => p.id === round.setterId);
  const currentTurnPlayer = room.players.find(
    (p) => p.id === round.turnOrder[round.currentTurnIndex]
  );
  const wrongGuessesLeft = room.settings.wrongGuessesAllowed - round.wrongGuesses;
  const showWordSetterModal = room.status === "inRound" && isWordSetter && !isComputerSetter && round.maskedWord === "";

  return (
    <div className="min-h-screen bg-background" data-testid="game-page">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-50">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="font-mono" data-testid="badge-round">
              Round {room.roundNumber}/{room.settings.totalRounds}
            </Badge>
            <Badge variant="secondary" className="hidden sm:flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {round.category || "Setting word..."}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLeave}
              data-testid="button-leave-game"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-4 md:py-6">
        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-4">
            {round.category && (
              <div
                className={cn(
                  "p-3 rounded-lg text-center",
                  isMyTurn
                    ? "bg-primary text-primary-foreground animate-pulse-glow"
                    : isWordSetter && !isComputerSetter
                    ? "bg-amber-500/10 border border-amber-500/30"
                    : "bg-muted"
                )}
              >
                {isWordSetter && !isComputerSetter ? (
                  <p className="font-medium">
                    You set the word! Watch others try to guess it.
                  </p>
                ) : isComputerSetter && !isMyTurn ? (
                  <p className="font-medium">
                    Computer chose a word. Wait for your turn!
                  </p>
                ) : isMyTurn ? (
                  <p className="font-semibold text-lg">
                    Your Turn! Pick a letter or try to solve.
                  </p>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-muted-foreground">Waiting for</span>
                    {currentTurnPlayer && (
                      <div className="flex items-center gap-2">
                        <PlayerAvatar player={currentTurnPlayer} size="sm" isCurrentTurn />
                        <span className="font-medium">{currentTurnPlayer.name}</span>
                      </div>
                    )}
                    <span className="text-muted-foreground">to guess</span>
                  </div>
                )}
              </div>
            )}

            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="w-full md:w-auto">
                    <HangmanDrawing
                      wrongGuesses={round.wrongGuesses}
                      maxWrongGuesses={room.settings.wrongGuessesAllowed}
                      isShaking={isShaking}
                    />
                  </div>

                  <div className="flex-1 w-full space-y-4">
                    {round.category && (
                      <Badge variant="secondary" className="w-full justify-center py-1.5 text-sm">
                        <Tag className="w-3 h-3 mr-2" />
                        Category: {round.category}
                      </Badge>
                    )}

                    {round.maskedWord ? (
                      <WordDisplay
                        maskedWord={round.maskedWord}
                        revealedIndices={round.revealedIndices}
                        animate
                      />
                    ) : (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent mx-auto mb-3" />
                        <p className="text-muted-foreground">
                          {setter?.name} is choosing a word...
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-4">
                      <div className="flex items-center gap-2">
                        <Heart className={cn(
                          "w-5 h-5",
                          wrongGuessesLeft <= 2 ? "text-destructive" : "text-muted-foreground"
                        )} />
                        <span className={cn(
                          "font-bold",
                          wrongGuessesLeft <= 2 && "text-destructive"
                        )}>
                          {wrongGuessesLeft} left
                        </span>
                      </div>
                      <Progress
                        value={(wrongGuessesLeft / room.settings.wrongGuessesAllowed) * 100}
                        className={cn(
                          "w-32 h-2",
                          wrongGuessesLeft <= 2 && "[&>div]:bg-destructive"
                        )}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {round.maskedWord && !isWordSetter && (
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <LetterKeyboard
                    guessedLetters={round.guessedLetters}
                    correctLetters={round.correctLetters}
                    wrongLetters={round.wrongLetters}
                    disabled={!isMyTurn}
                    onGuess={handleGuess}
                  />

                  {isMyTurn && (
                    <div className="flex justify-center pt-2">
                      <Button
                        variant="outline"
                        onClick={() => setShowSolveModal(true)}
                        data-testid="button-solve"
                      >
                        <Lightbulb className="w-4 h-4 mr-2" />
                        Solve the Word
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {round.history.length > 0 && (
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Recent Guesses
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-2">
                    {round.history.slice(-10).map((entry, index) => (
                      <Badge
                        key={index}
                        variant={entry.correct ? "default" : "destructive"}
                        className={cn(
                          "text-sm",
                          entry.correct && "bg-emerald-600"
                        )}
                      >
                        {entry.playerName}: {entry.guess}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="hidden lg:block">
              <Scoreboard
                players={room.players}
                currentPlayerId={playerId}
                currentTurnPlayerId={round.turnOrder[round.currentTurnIndex]}
                wordSetterId={round.setterId}
              />
            </div>

            <div className="lg:hidden">
              <Scoreboard
                players={room.players}
                currentPlayerId={playerId}
                currentTurnPlayerId={round.turnOrder[round.currentTurnIndex]}
                wordSetterId={round.setterId}
                compact
              />
            </div>
          </div>
        </div>
      </main>

      <WordSetterModal
        open={showWordSetterModal}
        onSubmit={handleSetWord}
      />

      <RoundEndModal
        open={room.status === "roundEnd" && !roundEndDismissed}
        winner={room.roundWinner}
        secretWord={secretWord || round.maskedWord.replace(/_/g, "?")}
        round={round}
        players={room.players}
        setterId={round.setterId}
        isHost={isHost}
        roundNumber={room.roundNumber}
        totalRounds={room.settings.totalRounds}
        onNextRound={nextRound}
        onClose={() => setRoundEndDismissed(true)}
        isComputerSetter={isComputerSetter}
      />

      <MatchEndModal
        open={room.status === "matchEnd" && !matchEndDismissed}
        players={room.players}
        isHost={isHost}
        onRestart={restartMatch}
        onLeave={handleLeave}
        onClose={() => setMatchEndDismissed(true)}
      />

      <SolveModal
        open={showSolveModal}
        onClose={() => setShowSolveModal(false)}
        onSubmit={handleSolve}
      />
    </div>
  );
}
