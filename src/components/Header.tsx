import { Compass, RotateCcw, MapPin } from 'lucide-react';

interface HeaderProps {
  hasResults: boolean;
  currentMood: string;
  moodEmoji: string;
  onReset: () => void;
}

export function Header({ hasResults, currentMood, moodEmoji, onReset }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-[var(--color-warm-100)]
                        bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <button
        onClick={onReset}
        className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity"
      >
        <div className="w-9 h-9 rounded-xl bg-[var(--color-accent)] flex items-center justify-center">
          <Compass size={20} className="text-white" />
        </div>
        <span className="text-xl font-semibold font-['Playfair_Display'] text-[var(--color-warm-800)]">
          Wander
        </span>
      </button>

      {hasResults && (
        <div className="flex items-center gap-3">
          {/* Current mood indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg
                          bg-[var(--color-warm-50)] border border-[var(--color-warm-100)]">
            <MapPin size={13} className="text-[var(--color-accent)]" />
            <span className="text-xs text-[var(--color-warm-500)] max-w-48 truncate">
              {moodEmoji} {currentMood}
            </span>
          </div>

          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm
                       text-[var(--color-warm-500)] hover:text-[var(--color-accent)]
                       hover:bg-[var(--color-accent)]/5 transition-all cursor-pointer"
          >
            <RotateCcw size={14} />
            New search
          </button>
        </div>
      )}
    </header>
  );
}
