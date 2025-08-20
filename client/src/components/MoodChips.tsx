import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Mood } from "@/types";

interface MoodChipsProps {
  selectedMoods: Mood[];
  onMoodChange: (moods: Mood[]) => void;
  size?: "sm" | "md";
  className?: string;
}

const MOOD_CONFIG: Record<Mood, { label: string; emoji: string; color: string }> = {
  healing: { label: "힐링", emoji: "🌿", color: "bg-mood-healing border-mood-healing" },
  modern: { label: "모던", emoji: "🏢", color: "bg-mood-modern border-mood-modern" },
  retro: { label: "레트로", emoji: "📻", color: "bg-mood-retro border-mood-retro" },
  family: { label: "패밀리", emoji: "👨‍👩‍👧‍👦", color: "bg-mood-family border-mood-family" },
  experimental: { label: "실험적", emoji: "🎨", color: "bg-mood-experimental border-mood-experimental" },
  classic: { label: "클래식", emoji: "🎭", color: "bg-mood-classic border-mood-classic" },
  outdoor: { label: "야외", emoji: "🌳", color: "bg-mood-outdoor border-mood-outdoor" },
  minimal: { label: "미니멀", emoji: "⚪", color: "bg-mood-minimal border-mood-minimal" }
};

export function MoodChips({ selectedMoods, onMoodChange, size = "md", className }: MoodChipsProps) {
  const toggleMood = (mood: Mood) => {
    if (selectedMoods.includes(mood)) {
      onMoodChange(selectedMoods.filter(m => m !== mood));
    } else {
      onMoodChange([...selectedMoods, mood]);
    }
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm"
  };

  return (
    <div className={cn("flex items-center space-x-2 overflow-x-auto", className)}>
      {Object.entries(MOOD_CONFIG).map(([mood, config]) => {
        const isSelected = selectedMoods.includes(mood as Mood);
        
        return (
          <Button
            key={mood}
            variant="outline"
            size="sm"
            onClick={() => toggleMood(mood as Mood)}
            className={cn(
              "flex-shrink-0 font-medium transition-all duration-200 hover:scale-105",
              sizeClasses[size],
              isSelected 
                ? cn(config.color, "text-gray-700 border-current shadow-sm scale-102")
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            )}
            data-testid={`chip-mood-${mood}`}
            data-mood={mood}
          >
            <span className="mr-1">{config.emoji}</span>
            {config.label}
          </Button>
        );
      })}
    </div>
  );
}
