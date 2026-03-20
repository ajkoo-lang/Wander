import { useState, useRef, useEffect } from 'react';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
import { MOOD_SUGGESTIONS } from '../moodEngine';

interface MoodInputProps {
  onSubmit: (mood: string) => void;
  isLoading: boolean;
}

export function MoodInput({ onSubmit, isLoading }: MoodInputProps) {
  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Auto-focus the input on mount after a short delay for animation
    const timer = setTimeout(() => inputRef.current?.focus(), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input.trim());
    }
  };

  const handleSuggestionClick = (text: string) => {
    setInput(text);
    onSubmit(text);
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '200ms' }}>
      {/* Search input */}
      <form onSubmit={handleSubmit} className="relative">
        <div className={`relative flex items-center rounded-2xl transition-all duration-300
                        ${isFocused
                          ? 'shadow-lg shadow-[var(--color-accent)]/10'
                          : 'shadow-md shadow-[var(--color-warm-200)]/50'
                        }`}>
          <Search
            className="absolute left-5 text-[var(--color-warm-400)] transition-colors duration-200"
            size={20}
            style={isFocused ? { color: 'var(--color-accent)' } : undefined}
          />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="I'm feeling..."
            className="w-full py-4.5 pl-13 pr-36 rounded-2xl border-2 border-[var(--color-warm-200)]
                       bg-white text-[var(--color-warm-800)] text-lg
                       placeholder:text-[var(--color-warm-400)]
                       focus:outline-none focus:border-[var(--color-accent)]
                       transition-all duration-200"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2.5 px-5 py-2.5 rounded-xl
                       bg-[var(--color-accent)] text-white font-medium text-sm
                       hover:bg-[var(--color-accent-hover)] active:scale-95
                       disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100
                       transition-all duration-200 flex items-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Sparkles size={15} className="animate-spin" />
                Searching
              </>
            ) : (
              <>
                Wander
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Helper text */}
      <p className="text-center text-xs text-[var(--color-warm-400)] mt-3 mb-4">
        Describe your mood, or pick a vibe below
      </p>

      {/* Mood suggestion chips */}
      <div className="flex flex-wrap justify-center gap-2 md:gap-2.5">
        {MOOD_SUGGESTIONS.map((suggestion, i) => (
          <button
            key={suggestion.text}
            onClick={() => handleSuggestionClick(suggestion.text)}
            disabled={isLoading}
            className="group px-3.5 py-2 rounded-xl text-sm
                       bg-white border border-[var(--color-warm-200)] text-[var(--color-warm-600)]
                       hover:border-[var(--color-accent)]/40 hover:bg-[var(--color-accent)]/5
                       hover:text-[var(--color-warm-800)] hover:shadow-sm
                       active:scale-95
                       disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100
                       transition-all duration-200 cursor-pointer
                       animate-fade-in-up flex items-center gap-1.5"
            style={{ animationDelay: `${400 + i * 50}ms` }}
          >
            <span className="text-base group-hover:scale-110 transition-transform duration-200">
              {suggestion.emoji}
            </span>
            {suggestion.text}
          </button>
        ))}
      </div>
    </div>
  );
}
