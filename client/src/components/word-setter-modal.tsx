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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { PRESET_CATEGORIES } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Sparkles, Send } from "lucide-react";

interface WordSetterModalProps {
  open: boolean;
  onSubmit: (category: string, word: string) => void;
}

export function WordSetterModal({ open, onSubmit }: WordSetterModalProps) {
  const [category, setCategory] = useState("");
  const [word, setWord] = useState("");
  const [error, setError] = useState("");

  const validateWord = (w: string) => {
    if (w.length < 3) return "Word must be at least 3 characters";
    if (w.length > 25) return "Word must be 25 characters or less";
    if (!/^[a-zA-Z\s-]+$/.test(w)) return "Only letters, spaces, and hyphens allowed";
    return "";
  };

  const handleSubmit = () => {
    const trimmedWord = word.trim();
    const trimmedCategory = category.trim();

    if (!trimmedCategory) {
      setError("Please select or enter a category");
      return;
    }

    const wordError = validateWord(trimmedWord);
    if (wordError) {
      setError(wordError);
      return;
    }

    onSubmit(trimmedCategory, trimmedWord);
    setWord("");
    setCategory("");
    setError("");
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-lg [&>button]:hidden" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="w-6 h-6 text-primary" />
            Set the Secret Word
          </DialogTitle>
          <DialogDescription>
            Choose a category and enter a word for others to guess. Make it challenging but fair!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label className="text-base font-semibold">Category</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_CATEGORIES.map((cat) => (
                <Badge
                  key={cat}
                  variant={category === cat ? "default" : "outline"}
                  className={cn(
                    "cursor-pointer text-sm px-3 py-1.5 transition-all",
                    category === cat ? "bg-primary" : "hover-elevate"
                  )}
                  onClick={() => setCategory(cat)}
                  data-testid={`badge-category-${cat.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {cat}
                </Badge>
              ))}
            </div>
            <Input
              placeholder="Or type a custom category..."
              value={PRESET_CATEGORIES.includes(category as typeof PRESET_CATEGORIES[number]) ? "" : category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-2"
              data-testid="input-custom-category"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Secret Word</Label>
              <span className="text-sm text-muted-foreground">
                {word.length}/25
              </span>
            </div>
            <Input
              placeholder="Enter the word to guess..."
              value={word}
              onChange={(e) => {
                setWord(e.target.value);
                setError("");
              }}
              maxLength={25}
              className="text-lg font-mono uppercase tracking-wider"
              data-testid="input-secret-word"
            />
            <p className="text-xs text-muted-foreground">
              3-25 characters. Letters, spaces, and hyphens only.
            </p>
          </div>

          {error && (
            <p className="text-sm text-destructive font-medium animate-fade-in">{error}</p>
          )}

          <Button
            onClick={handleSubmit}
            className="w-full"
            size="lg"
            disabled={!category || !word}
            data-testid="button-submit-word"
          >
            <Send className="w-4 h-4 mr-2" />
            Set Word
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
