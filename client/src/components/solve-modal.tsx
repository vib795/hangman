import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lightbulb, Send, X } from "lucide-react";

interface SolveModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (word: string) => void;
}

export function SolveModal({ open, onClose, onSubmit }: SolveModalProps) {
  const [guess, setGuess] = useState("");

  const handleSubmit = () => {
    if (guess.trim()) {
      onSubmit(guess.trim());
      setGuess("");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Solve the Word
          </DialogTitle>
          <DialogDescription>
            Take a guess at the complete word. Warning: If wrong, this counts as a wrong guess!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Input
            placeholder="Enter your guess..."
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            className="text-lg font-mono uppercase tracking-wider"
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            data-testid="input-solve-word"
          />

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1"
              disabled={!guess.trim()}
              data-testid="button-submit-solve"
            >
              <Send className="w-4 h-4 mr-2" />
              Submit
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
