import { Compass } from 'lucide-react';

interface HeaderProps {
  hasResults: boolean;
  onReset: () => void;
}

export function Header({ hasResults, onReset }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-6 py-4">
      <button
        onClick={onReset}
        className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
      >
        <Compass size={28} className="text-[var(--color-accent)]" />
        <span className="text-xl font-semibold font-['Playfair_Display'] text-[var(--color-warm-800)]">
          Wander
        </span>
      </button>

      {hasResults && (
        <button
          onClick={onReset}
          className="text-sm text-[var(--color-warm-500)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
        >
          New search
        </button>
      )}
    </header>
  );
}
