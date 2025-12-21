import { cn } from "@/lib/utils";

interface HangmanDrawingProps {
  wrongGuesses: number;
  maxWrongGuesses: number;
  isShaking?: boolean;
}

export function HangmanDrawing({ wrongGuesses, maxWrongGuesses, isShaking }: HangmanDrawingProps) {
  const progress = wrongGuesses / maxWrongGuesses;
  
  const parts = [
    { threshold: 1 / 10, element: "gallows" },
    { threshold: 2 / 10, element: "head" },
    { threshold: 3 / 10, element: "body" },
    { threshold: 4 / 10, element: "leftArm" },
    { threshold: 5 / 10, element: "rightArm" },
    { threshold: 6 / 10, element: "leftLeg" },
    { threshold: 7 / 10, element: "rightLeg" },
    { threshold: 8 / 10, element: "leftHand" },
    { threshold: 9 / 10, element: "rightHand" },
    { threshold: 10 / 10, element: "face" },
  ];

  const visibleParts = parts.filter((part) => progress >= part.threshold).map((p) => p.element);

  return (
    <div className={cn("w-full max-w-[200px] mx-auto", isShaking && "animate-shake")} data-testid="hangman-drawing">
      <svg
        viewBox="0 0 200 250"
        className="w-full h-auto"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-testid="hangman-svg"
      >
        {/* Base and gallows - always visible */}
        <line
          x1="20"
          y1="230"
          x2="100"
          y2="230"
          className="stroke-foreground"
          strokeWidth="4"
        />
        
        {visibleParts.includes("gallows") && (
          <>
            <line
              x1="60"
              y1="230"
              x2="60"
              y2="20"
              className="stroke-foreground transition-all duration-300"
              strokeWidth="4"
            />
            <line
              x1="60"
              y1="20"
              x2="140"
              y2="20"
              className="stroke-foreground transition-all duration-300"
              strokeWidth="4"
            />
            <line
              x1="140"
              y1="20"
              x2="140"
              y2="50"
              className="stroke-foreground transition-all duration-300"
              strokeWidth="4"
            />
          </>
        )}

        {/* Head */}
        {visibleParts.includes("head") && (
          <circle
            cx="140"
            cy="70"
            r="20"
            className="stroke-foreground fill-none transition-all duration-300"
            strokeWidth="3"
          />
        )}

        {/* Body */}
        {visibleParts.includes("body") && (
          <line
            x1="140"
            y1="90"
            x2="140"
            y2="150"
            className="stroke-foreground transition-all duration-300"
            strokeWidth="3"
          />
        )}

        {/* Left Arm */}
        {visibleParts.includes("leftArm") && (
          <line
            x1="140"
            y1="100"
            x2="110"
            y2="130"
            className="stroke-foreground transition-all duration-300"
            strokeWidth="3"
          />
        )}

        {/* Right Arm */}
        {visibleParts.includes("rightArm") && (
          <line
            x1="140"
            y1="100"
            x2="170"
            y2="130"
            className="stroke-foreground transition-all duration-300"
            strokeWidth="3"
          />
        )}

        {/* Left Leg */}
        {visibleParts.includes("leftLeg") && (
          <line
            x1="140"
            y1="150"
            x2="110"
            y2="190"
            className="stroke-foreground transition-all duration-300"
            strokeWidth="3"
          />
        )}

        {/* Right Leg */}
        {visibleParts.includes("rightLeg") && (
          <line
            x1="140"
            y1="150"
            x2="170"
            y2="190"
            className="stroke-foreground transition-all duration-300"
            strokeWidth="3"
          />
        )}

        {/* Left Hand */}
        {visibleParts.includes("leftHand") && (
          <circle
            cx="105"
            cy="135"
            r="5"
            className="stroke-foreground fill-foreground transition-all duration-300"
            strokeWidth="2"
          />
        )}

        {/* Right Hand */}
        {visibleParts.includes("rightHand") && (
          <circle
            cx="175"
            cy="135"
            r="5"
            className="stroke-foreground fill-foreground transition-all duration-300"
            strokeWidth="2"
          />
        )}

        {/* Face (eyes and mouth when almost dead) */}
        {visibleParts.includes("face") && (
          <>
            <line
              x1="132"
              y1="65"
              x2="137"
              y2="70"
              className="stroke-destructive transition-all duration-300"
              strokeWidth="2"
            />
            <line
              x1="137"
              y1="65"
              x2="132"
              y2="70"
              className="stroke-destructive transition-all duration-300"
              strokeWidth="2"
            />
            <line
              x1="143"
              y1="65"
              x2="148"
              y2="70"
              className="stroke-destructive transition-all duration-300"
              strokeWidth="2"
            />
            <line
              x1="148"
              y1="65"
              x2="143"
              y2="70"
              className="stroke-destructive transition-all duration-300"
              strokeWidth="2"
            />
            <path
              d="M 130 80 Q 140 75 150 80"
              className="stroke-destructive fill-none transition-all duration-300"
              strokeWidth="2"
            />
          </>
        )}
      </svg>
    </div>
  );
}
