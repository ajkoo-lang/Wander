import { Star, MapPin, Clock, DollarSign, Navigation, ExternalLink } from 'lucide-react';
import type { PlaceResult } from '../types';

interface PlaceCardProps {
  place: PlaceResult;
  isSelected: boolean;
  onClick: () => void;
  userLocation?: { lat: number; lng: number };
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

function getDistance(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): string {
  const R = 6371;
  const dLat = ((to.lat - from.lat) * Math.PI) / 180;
  const dLon = ((to.lng - from.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from.lat * Math.PI) / 180) *
      Math.cos((to.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;

  if (d < 1) return `${Math.round(d * 1000)}m`;
  return `${d.toFixed(1)}km`;
}

function getRatingColor(rating: number): string {
  if (rating >= 4.5) return 'text-green-600';
  if (rating >= 4.0) return 'text-[var(--color-sage)]';
  if (rating >= 3.5) return 'text-[var(--color-sand)]';
  return 'text-[var(--color-warm-400)]';
}

export function PlaceCard({ place, isSelected, onClick, userLocation }: PlaceCardProps) {
  const mapsUrl = `https://www.google.com/maps/place/?q=place_id:${place.id}`;

  return (
    <div
      onClick={onClick}
      className={`group w-full text-left rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer
                  border-2 bg-white
                  ${isSelected
                    ? 'border-[var(--color-accent)] shadow-lg'
                    : 'border-[var(--color-warm-100)] hover:border-[var(--color-warm-300)] hover:shadow-md'
                  }`}
      style={isSelected ? {
        boxShadow: '0 10px 15px -3px var(--color-accent-10), 0 4px 6px -4px var(--color-accent-10)',
        transform: 'scale(1.01)',
      } : undefined}
    >
      {/* Photo */}
      <div className="relative h-32 bg-gradient-to-br from-[var(--color-warm-100)] to-[var(--color-warm-200)] overflow-hidden">
        {place.photoUrl ? (
          <img
            src={place.photoUrl}
            alt={place.name}
            className="place-photo rounded-t-2xl group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <MapPin size={28} className="text-[var(--color-warm-300)]" />
          </div>
        )}

        {/* Type badge */}
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-medium
                         backdrop-blur-sm text-[var(--color-warm-700)]"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', fontSize: '11px' }}>
          {getTypeLabel(place.types)}
        </span>

        {/* Distance badge */}
        {userLocation && (
          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full font-medium
                           backdrop-blur-sm text-white flex items-center gap-1"
                style={{ backgroundColor: 'var(--color-navy-80)', fontSize: '11px' }}>
            <Navigation size={9} />
            {getDistance(userLocation, place.location)}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-semibold text-[var(--color-warm-800)] text-sm leading-tight mb-1.5 font-sans
                        truncate group-hover:text-[var(--color-accent)] transition-colors">
          {place.name}
        </h3>

        {/* Rating & meta row */}
        <div className="flex items-center gap-2 text-xs text-[var(--color-warm-500)] mb-2">
          {place.rating && (
            <span className={`flex items-center gap-0.5 font-medium ${getRatingColor(place.rating)}`}>
              <Star size={12} className="fill-current" />
              {place.rating.toFixed(1)}
              {place.userRatingCount && (
                <span className="text-[var(--color-warm-400)] font-normal">
                  ({place.userRatingCount > 999
                    ? `${(place.userRatingCount / 1000).toFixed(1)}k`
                    : place.userRatingCount})
                </span>
              )}
            </span>
          )}
          {place.priceLevel !== undefined && (
            <span className="text-[var(--color-warm-400)]">
              <DollarSign size={11} className="inline" />
              {getPriceLabel(place.priceLevel)}
            </span>
          )}
          {place.isOpen !== undefined && (
            <span className={`flex items-center gap-0.5 ${place.isOpen ? 'text-green-600' : 'text-red-400'}`}>
              <Clock size={11} />
              {place.isOpen ? 'Open now' : 'Closed'}
            </span>
          )}
        </div>

        {/* Address */}
        <p className="text-xs text-[var(--color-warm-400)] truncate mb-2.5">
          {place.address}
        </p>

        {/* Action button — visible on selected, hover (desktop), or always on mobile */}
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg text-xs font-medium
                     bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]
                     active:scale-[0.98] transition-all
                     ${isSelected
                       ? 'opacity-100'
                       : 'md:opacity-0 md:group-hover:opacity-100 opacity-100'
                     }`}
        >
          <ExternalLink size={12} />
          Open in Google Maps
        </a>
      </div>
    </div>
  );
}
