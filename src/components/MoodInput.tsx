import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { MOOD_SUGGESTIONS } from '../moodEngine';

interface MoodInputProps {
  onSubmit: (mood: string) => void;
  isLoading: boolean;
}

export function MoodInput({ onSubmit, isLoading }: MoodInputProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input.trim());
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    onSubmit(suggestion);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <Search
            className="absolute left-4 text-[var(--color-warm-400)]"
            size={20}
          />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="How are you feeling? What do you want to experience?"
            className="w-full py-4 pl-12 pr-32 rounded-2xl border-2 border-[var(--color-warm-200)]
                       bg-white text-[var(--color-warm-800)] text-lg
                       placeholder:text-[var(--color-warm-400)]
                       focus:outline-none focus:border-[var(--color-accent)] focus:ring-4 focus:ring-[var(--color-accent)]/10
                       transition-all duration-200"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 px-6 py-2.5 rounded-xl
                       bg-[var(--color-accent)] text-white font-medium
                       hover:bg-[var(--color-accent-hover)]
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200 flex items-center gap-2"
          >
            <Sparkles size={16} />
            {isLoading ? 'Searching...' : 'Wander'}
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {MOOD_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => handleSuggestionClick(suggestion)}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-full text-sm
                       bg-white border border-[var(--color-warm-200)] text-[var(--color-warm-600)]
                       hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent)]/5
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-200 cursor-pointer"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
