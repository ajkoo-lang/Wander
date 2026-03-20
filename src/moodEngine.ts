import type { MoodProfile } from './types';

interface MoodMapping {
  keywords: string[];
  placeTypes: string[];
  searchTerms: string[];
  emoji: string;
  label: string;
}

const MOOD_MAPPINGS: Record<string, MoodMapping> = {
  relaxed: {
    keywords: ['relax', 'chill', 'calm', 'peaceful', 'quiet', 'unwind', 'zen', 'serene', 'tranquil', 'mellow', 'slow', 'easy'],
    placeTypes: ['spa', 'park', 'cafe'],
    searchTerms: ['quiet cafe', 'park', 'spa', 'garden', 'bookstore', 'tea house'],
    emoji: '🧘',
    label: 'Relaxing spots',
  },
  adventurous: {
    keywords: ['adventure', 'exciting', 'thrill', 'explore', 'active', 'outdoors', 'adrenaline', 'bold', 'daring', 'discover'],
    placeTypes: ['tourist_attraction', 'amusement_park', 'park'],
    searchTerms: ['hiking', 'rock climbing', 'adventure sports', 'kayaking', 'outdoor activities'],
    emoji: '🏔️',
    label: 'Adventures',
  },
  romantic: {
    keywords: ['romantic', 'date', 'love', 'intimate', 'cozy', 'couple', 'anniversary', 'special', 'candlelit'],
    placeTypes: ['restaurant', 'bar'],
    searchTerms: ['romantic restaurant', 'wine bar', 'rooftop bar', 'fine dining', 'sunset views'],
    emoji: '💕',
    label: 'Date spots',
  },
  social: {
    keywords: ['social', 'friends', 'fun', 'party', 'group', 'hangout', 'lively', 'energetic', 'vibrant', 'people'],
    placeTypes: ['bar', 'night_club', 'bowling_alley', 'restaurant'],
    searchTerms: ['bar', 'brewery', 'game room', 'karaoke', 'live music venue'],
    emoji: '🎉',
    label: 'Social spots',
  },
  hungry: {
    keywords: ['hungry', 'food', 'eat', 'starving', 'craving', 'dinner', 'lunch', 'breakfast', 'brunch', 'snack', 'meal', 'taste'],
    placeTypes: ['restaurant', 'cafe', 'bakery'],
    searchTerms: ['restaurant', 'food hall', 'street food', 'brunch spot', 'local food'],
    emoji: '🍽️',
    label: 'Food & dining',
  },
  cultural: {
    keywords: ['culture', 'art', 'museum', 'history', 'learn', 'gallery', 'exhibit', 'theater', 'creative', 'inspired'],
    placeTypes: ['museum', 'art_gallery'],
    searchTerms: ['museum', 'art gallery', 'theater', 'cultural center', 'historic site'],
    emoji: '🎨',
    label: 'Culture & art',
  },
  coffee: {
    keywords: ['coffee', 'caffeine', 'espresso', 'latte', 'study', 'work', 'laptop', 'focus', 'productive', 'read'],
    placeTypes: ['cafe'],
    searchTerms: ['coffee shop', 'specialty coffee', 'cozy cafe', 'work-friendly cafe'],
    emoji: '☕',
    label: 'Coffee spots',
  },
  nature: {
    keywords: ['nature', 'green', 'trees', 'fresh air', 'walk', 'hike', 'scenic', 'beach', 'lake', 'river', 'mountain', 'outside'],
    placeTypes: ['park'],
    searchTerms: ['park', 'nature trail', 'botanical garden', 'beach', 'scenic viewpoint'],
    emoji: '🌿',
    label: 'Nature & outdoors',
  },
  nightlife: {
    keywords: ['night', 'drinks', 'dance', 'club', 'bar', 'cocktail', 'music', 'dj', 'late', 'evening'],
    placeTypes: ['night_club', 'bar'],
    searchTerms: ['cocktail bar', 'nightclub', 'live music', 'rooftop bar', 'jazz club'],
    emoji: '🌙',
    label: 'Nightlife',
  },
  wellness: {
    keywords: ['wellness', 'health', 'yoga', 'meditation', 'gym', 'exercise', 'fitness', 'mindful', 'stretch', 'workout'],
    placeTypes: ['gym', 'spa'],
    searchTerms: ['yoga studio', 'spa', 'wellness center', 'meditation', 'pilates'],
    emoji: '💆',
    label: 'Wellness',
  },
  shopping: {
    keywords: ['shop', 'buy', 'browse', 'retail', 'mall', 'boutique', 'vintage', 'thrift', 'market', 'gift'],
    placeTypes: ['shopping_mall', 'store'],
    searchTerms: ['boutique', 'vintage shop', 'market', 'shopping district', 'local shops'],
    emoji: '🛍️',
    label: 'Shopping',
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

  scores.sort((a, b) => b.score - a.score);

  const topMoods = scores.slice(0, 2);

  if (topMoods.length === 0) {
    return {
      query: input,
      placeTypes: ['restaurant', 'cafe', 'tourist_attraction', 'park'],
      keywords: input.split(/\s+/).filter(w => w.length > 3),
      radius: 2000,
      emoji: '✨',
      label: 'Places for you',
    };
  }

  const placeTypes = [...new Set(topMoods.flatMap(m => m.mapping.placeTypes))];
  const searchTerms = [...new Set(topMoods.flatMap(m => m.mapping.searchTerms))];
  const selectedTerms = searchTerms.slice(0, 3);

  return {
    query: selectedTerms.join(' | '),
    placeTypes,
    keywords: selectedTerms,
    radius: 2000,
    emoji: topMoods[0].mapping.emoji,
    label: topMoods[0].mapping.label,
  };
}

export interface MoodSuggestion {
  text: string;
  emoji: string;
  color: string;
}

export const MOOD_SUGGESTIONS: MoodSuggestion[] = [
  { text: "Adventurous & exploring", emoji: "🏔️", color: "#e07a5f" },
  { text: "Quiet & relaxing", emoji: "🧘", color: "#81b29a" },
  { text: "Romantic date night", emoji: "💕", color: "#e07a5f" },
  { text: "Hungry for great food", emoji: "🍽️", color: "#f2cc8f" },
  { text: "Need coffee & focus", emoji: "☕", color: "#a67c52" },
  { text: "Art & culture", emoji: "🎨", color: "#3d405b" },
  { text: "Fun with friends", emoji: "🎉", color: "#e07a5f" },
  { text: "Nature & fresh air", emoji: "🌿", color: "#81b29a" },
  { text: "Night out & drinks", emoji: "🌙", color: "hsl(240, 20%, 36%)" },
  { text: "Shopping & browsing", emoji: "🛍️", color: "#c49e6a" },
];
