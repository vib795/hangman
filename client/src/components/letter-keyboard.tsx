import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LetterKeyboardProps {
  guessedLetters: string[];
  correctLetters: string[];
  wrongLetters: string[];
  disabled?: boolean;
  onGuess: (letter: string) => void;
}

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

export function LetterKeyboard({
  guessedLetters,
  correctLetters,
  wrongLetters,
  disabled,
  onGuess,
}: LetterKeyboardProps) {
  const getLetterState = (letter: string) => {
    if (correctLetters.includes(letter)) return "correct";
    if (wrongLetters.includes(letter)) return "wrong";
    if (guessedLetters.includes(letter)) return "used";
    return "available";
  };

  return (
    <div className="flex flex-col items-center gap-2 w-full max-w-lg mx-auto">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1 md:gap-2 justify-center">
          {row.map((letter) => {
            const state = getLetterState(letter);
            const isUsed = state !== "available";

            return (
              <Button
                key={letter}
                variant={
                  state === "correct" ? "default" :
                  state === "wrong" ? "destructive" :
                  "outline"
                }
                size="sm"
                disabled={isUsed || disabled}
                onClick={() => onGuess(letter)}
                data-testid={`button-letter-${letter.toLowerCase()}`}
                className={cn(
                  "w-8 h-10 md:w-10 md:h-12 p-0 font-bold text-sm md:text-base",
                  state === "correct" && "bg-emerald-600 hover:bg-emerald-700 border-emerald-700",
                  state === "wrong" && "line-through opacity-60",
                  state === "available" && !disabled && "hover-elevate"
                )}
              >
                {letter}
              </Button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
