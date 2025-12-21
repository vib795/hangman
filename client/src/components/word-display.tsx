import { cn } from "@/lib/utils";

interface WordDisplayProps {
  maskedWord: string;
  revealedIndices: number[];
  animate?: boolean;
}

export function WordDisplay({ maskedWord, revealedIndices, animate }: WordDisplayProps) {
  const letters = maskedWord.split("");

  return (
    <div className="flex flex-wrap justify-center gap-2 md:gap-3 py-4" data-testid="word-display">
      {letters.map((letter, index) => {
        const isSpace = letter === " ";
        const isRevealed = revealedIndices.includes(index);
        const displayLetter = isSpace ? "" : letter === "_" ? "" : letter;

        if (isSpace) {
          return <div key={index} className="w-4 md:w-6" />;
        }

        return (
          <div
            key={index}
            className={cn(
              "w-10 h-14 md:w-12 md:h-16 flex items-center justify-center",
              "border-b-4 border-foreground/30",
              "font-mono text-2xl md:text-3xl font-bold uppercase",
              isRevealed && animate && "animate-letter-reveal"
            )}
          >
            <span className={cn(
              "transition-all duration-300",
              displayLetter ? "text-foreground" : "text-transparent"
            )}>
              {displayLetter || "_"}
            </span>
          </div>
        );
      })}
    </div>
  );
}
