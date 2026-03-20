import { Star, MapPin, Clock, DollarSign } from 'lucide-react';
import type { PlaceResult } from '../types';

interface PlaceCardProps {
  place: PlaceResult;
  isSelected: boolean;
  onClick: () => void;
}

function getPriceLabel(level?: number): string {
  if (level === undefined) return '';
  return '$'.repeat(level + 1);
}

function getTypeLabel(types: string[]): string {
  const typeMap: Record<string, string> = {
    restaurant: 'Restaurant',
    cafe: 'Cafe',
    bar: 'Bar',
    park: 'Park',
    museum: 'Museum',
    art_gallery: 'Gallery',
    night_club: 'Nightclub',
    spa: 'Spa',
    gym: 'Gym',
    bakery: 'Bakery',
    shopping_mall: 'Shopping',
    tourist_attraction: 'Attraction',
    book_store: 'Bookstore',
    library: 'Library',
  };

  for (const type of types) {
    if (typeMap[type]) return typeMap[type];
  }
  return types[0]?.replace(/_/g, ' ') || 'Place';
}

export function PlaceCard({ place, isSelected, onClick }: PlaceCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer
                  border-2 bg-white hover:shadow-lg
                  ${isSelected
                    ? 'border-[var(--color-accent)] shadow-lg ring-4 ring-[var(--color-accent)]/10'
                    : 'border-[var(--color-warm-100)] hover:border-[var(--color-warm-300)]'
                  }`}
    >
      {/* Photo */}
      <div className="relative h-36 bg-gradient-to-br from-[var(--color-warm-100)] to-[var(--color-warm-200)]">
        {place.photoUrl ? (
          <img
            src={place.photoUrl}
            alt={place.name}
            className="place-photo rounded-t-2xl"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin size={32} className="text-[var(--color-warm-300)]" />
          </div>
        )}
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-medium
                         bg-white/90 backdrop-blur-sm text-[var(--color-warm-700)]">
          {getTypeLabel(place.types)}
        </span>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-semibold text-[var(--color-warm-800)] text-sm leading-tight mb-1 font-sans truncate">
          {place.name}
        </h3>

        <div className="flex items-center gap-2 text-xs text-[var(--color-warm-500)] mb-1.5">
          {place.rating && (
            <span className="flex items-center gap-0.5">
              <Star size={12} className="fill-[var(--color-sand)] text-[var(--color-sand)]" />
              {place.rating.toFixed(1)}
              {place.userRatingCount && (
                <span className="text-[var(--color-warm-400)]">({place.userRatingCount})</span>
              )}
            </span>
          )}
          {place.priceLevel !== undefined && (
            <span className="flex items-center gap-0.5">
              <DollarSign size={12} />
              {getPriceLabel(place.priceLevel)}
            </span>
          )}
          {place.isOpen !== undefined && (
            <span className={`flex items-center gap-0.5 ${place.isOpen ? 'text-[var(--color-sage)]' : 'text-[var(--color-accent)]'}`}>
              <Clock size={12} />
              {place.isOpen ? 'Open' : 'Closed'}
            </span>
          )}
        </div>

        <p className="text-xs text-[var(--color-warm-400)] truncate">
          {place.address}
        </p>
      </div>
    </button>
  );
}
