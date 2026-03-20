export interface PlaceResult {
  id: string;
  name: string;
  address: string;
  rating?: number;
  userRatingCount?: number;
  types: string[];
  location: {
    lat: number;
    lng: number;
  };
  photoUrl?: string;
  priceLevel?: number;
  isOpen?: boolean;
  description?: string;
}

export interface MoodProfile {
  query: string;
  placeTypes: string[];
  keywords: string[];
  radius: number;
  emoji: string;
  label: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
}

export type SortOption = 'relevance' | 'reviews' | 'rating' | 'distance';
