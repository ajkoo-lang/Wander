import { useState, useRef, useEffect } from 'react';
import { Search, ArrowRight } from 'lucide-react';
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
      <form onSubmit={handleSubmit} className="relative">
        <div
          className="relative flex items-center rounded-2xl transition-all duration-300"
          style={{
            boxShadow: isFocused
              ? '0 10px 15px -3px var(--color-accent-10), 0 4px 6px -4px var(--color-accent-10)'
              : '0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05)',
          }}
        >
          <Search
            className="absolute left-5 transition-colors duration-200"
            size={20}
            style={{ color: isFocused ? 'var(--color-accent)' : 'var(--color-warm-400)' }}
          />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="I'm feeling..."
            className="w-full rounded-2xl border-2 border-[var(--color-warm-200)]
                       bg-white text-[var(--color-warm-800)] text-lg
                       placeholder:text-[var(--color-warm-400)]
                       focus:outline-none focus:border-[var(--color-accent)]
                       transition-all duration-200"
            style={{ padding: '18px 144px 18px 52px' }}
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
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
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

      <p className="text-center text-xs text-[var(--color-warm-400)] mt-3 mb-4">
        Describe your mood, or pick a vibe below
      </p>

      <div className="flex flex-wrap justify-center gap-2 md:gap-2.5">
        {MOOD_SUGGESTIONS.map((suggestion, i) => (
          <button
            key={suggestion.text}
            onClick={() => handleSuggestionClick(suggestion.text)}
            disabled={isLoading}
            className="group px-3.5 py-2 rounded-xl text-sm
                       bg-white border border-[var(--color-warm-200)] text-[var(--color-warm-600)]
                       hover:text-[var(--color-warm-800)] hover:shadow-sm
                       active:scale-95
                       disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100
                       transition-all duration-200 cursor-pointer
                       animate-fade-in-up flex items-center gap-1.5"
            style={{
              animationDelay: `${400 + i * 50}ms`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-accent-40)';
              e.currentTarget.style.backgroundColor = 'var(--color-accent-05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '';
              e.currentTarget.style.backgroundColor = '';
            }}
          >
            <span className="text-base group-hover:scale-110 transition-transform duration-200 inline-block">
              {suggestion.emoji}
            </span>
            {suggestion.text}
          </button>
        ))}
      </div>
    </div>
  );
}
