import type { MoodProfile } from './types';

interface MoodMapping {
  keywords: string[];
  placeTypes: string[];
  searchTerms: string[];
}

const MOOD_MAPPINGS: Record<string, MoodMapping> = {
  relaxed: {
    keywords: ['relax', 'chill', 'calm', 'peaceful', 'quiet', 'unwind', 'zen', 'serene', 'tranquil', 'mellow'],
    placeTypes: ['spa', 'park', 'cafe'],
    searchTerms: ['quiet cafe', 'park', 'spa', 'garden', 'bookstore', 'tea house'],
  },
  adventurous: {
    keywords: ['adventure', 'exciting', 'thrill', 'explore', 'active', 'outdoors', 'adrenaline', 'bold', 'daring'],
    placeTypes: ['tourist_attraction', 'amusement_park', 'park'],
    searchTerms: ['hiking', 'rock climbing', 'adventure sports', 'kayaking', 'outdoor activities'],
  },
  romantic: {
    keywords: ['romantic', 'date', 'love', 'intimate', 'cozy', 'couple', 'anniversary', 'special'],
    placeTypes: ['restaurant', 'bar'],
    searchTerms: ['romantic restaurant', 'wine bar', 'rooftop bar', 'fine dining', 'sunset views'],
  },
  social: {
    keywords: ['social', 'friends', 'fun', 'party', 'group', 'hangout', 'lively', 'energetic', 'vibrant'],
    placeTypes: ['bar', 'night_club', 'bowling_alley', 'restaurant'],
    searchTerms: ['bar', 'brewery', 'game room', 'karaoke', 'live music venue'],
  },
  hungry: {
    keywords: ['hungry', 'food', 'eat', 'starving', 'craving', 'dinner', 'lunch', 'breakfast', 'brunch', 'snack'],
    placeTypes: ['restaurant', 'cafe', 'bakery'],
    searchTerms: ['restaurant', 'food hall', 'street food', 'brunch spot', 'local food'],
  },
  cultural: {
    keywords: ['culture', 'art', 'museum', 'history', 'learn', 'gallery', 'exhibit', 'theater', 'creative', 'inspired'],
    placeTypes: ['museum', 'art_gallery'],
    searchTerms: ['museum', 'art gallery', 'theater', 'cultural center', 'historic site'],
  },
  coffee: {
    keywords: ['coffee', 'caffeine', 'espresso', 'latte', 'study', 'work', 'laptop', 'focus', 'productive'],
    placeTypes: ['cafe'],
    searchTerms: ['coffee shop', 'specialty coffee', 'cozy cafe', 'work-friendly cafe'],
  },
  nature: {
    keywords: ['nature', 'green', 'trees', 'fresh air', 'walk', 'hike', 'scenic', 'beach', 'lake', 'river', 'mountain'],
    placeTypes: ['park'],
    searchTerms: ['park', 'nature trail', 'botanical garden', 'beach', 'scenic viewpoint'],
  },
  nightlife: {
    keywords: ['night', 'drinks', 'dance', 'club', 'bar', 'cocktail', 'music', 'dj', 'late'],
    placeTypes: ['night_club', 'bar'],
    searchTerms: ['cocktail bar', 'nightclub', 'live music', 'rooftop bar', 'jazz club'],
  },
  wellness: {
    keywords: ['wellness', 'health', 'yoga', 'meditation', 'gym', 'exercise', 'fitness', 'mindful', 'stretch'],
    placeTypes: ['gym', 'spa'],
    searchTerms: ['yoga studio', 'spa', 'wellness center', 'meditation', 'pilates'],
  },
  shopping: {
    keywords: ['shop', 'buy', 'browse', 'retail', 'mall', 'boutique', 'vintage', 'thrift', 'market'],
    placeTypes: ['shopping_mall', 'store'],
    searchTerms: ['boutique', 'vintage shop', 'market', 'shopping district', 'local shops'],
  },
};

function scoreMood(input: string, mapping: MoodMapping): number {
  const lower = input.toLowerCase();
  let score = 0;
  for (const keyword of mapping.keywords) {
    if (lower.includes(keyword)) {
      score += 1;
    }
  }
  return score;
}

export function analyzeMood(input: string): MoodProfile {
  const scores: { mood: string; score: number; mapping: MoodMapping }[] = [];

  for (const [mood, mapping] of Object.entries(MOOD_MAPPINGS)) {
    const score = scoreMood(input, mapping);
    if (score > 0) {
      scores.push({ mood, score, mapping });
    }
  }

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Take top 2 moods or default to a general exploration
  const topMoods = scores.slice(0, 2);

  if (topMoods.length === 0) {
    // Default: general exploration based on the raw input
    return {
      query: input,
      placeTypes: ['restaurant', 'cafe', 'tourist_attraction', 'park'],
      keywords: input.split(/\s+/).filter(w => w.length > 3),
      radius: 2000,
    };
  }

  const placeTypes = [...new Set(topMoods.flatMap(m => m.mapping.placeTypes))];
  const searchTerms = [...new Set(topMoods.flatMap(m => m.mapping.searchTerms))];

  // Pick 2-3 search terms to use
  const selectedTerms = searchTerms.slice(0, 3);

  return {
    query: selectedTerms.join(' | '),
    placeTypes,
    keywords: selectedTerms,
    radius: 2000,
  };
}

export const MOOD_SUGGESTIONS = [
  "I'm feeling adventurous and want to explore",
  "Somewhere quiet to relax with a good book",
  "Date night — romantic and cozy",
  "Hungry! Show me the best food nearby",
  "I need a great coffee shop to work from",
  "Looking for art, culture, and inspiration",
  "Fun night out with friends",
  "I want to be surrounded by nature",
];
