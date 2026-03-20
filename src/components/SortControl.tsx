import { ArrowDownUp } from 'lucide-react';
import type { SortOption } from '../types';

interface SortControlProps {
  value: SortOption;
  onChange: (sort: SortOption) => void;
}

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'relevance', label: 'Best match' },
  { value: 'reviews', label: 'Most reviewed' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'distance', label: 'Nearest' },
];

export function SortControl({ value, onChange }: SortControlProps) {
  return (
    <div className="flex items-center gap-1.5">
      <ArrowDownUp size={13} className="text-[var(--color-warm-400)] shrink-0" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="text-xs font-medium text-[var(--color-warm-600)] bg-transparent
                   border border-[var(--color-warm-200)] rounded-lg px-2 py-1
                   focus:outline-none focus:border-[var(--color-accent)]
                   cursor-pointer appearance-none"
        style={{ backgroundImage: 'none', paddingRight: '8px' }}
      >
        {OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
