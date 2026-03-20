import type { PlaceResult, MoodProfile, UserLocation } from './types';

export async function searchPlaces(
  map: google.maps.Map,
  location: UserLocation,
  moodProfile: MoodProfile,
): Promise<PlaceResult[]> {
  const service = new google.maps.places.PlacesService(map);
  const allResults: PlaceResult[] = [];
  const seenIds = new Set<string>();

  // Search with each keyword
  const searchPromises = moodProfile.keywords.slice(0, 3).map(
    (keyword) =>
      new Promise<google.maps.places.PlaceResult[]>((resolve) => {
        service.nearbySearch(
          {
            location: new google.maps.LatLng(location.lat, location.lng),
            radius: moodProfile.radius,
            keyword,
          },
          (results, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && results) {
              resolve(results);
            } else {
              resolve([]);
            }
          },
        );
      }),
  );

  const searchResults = await Promise.all(searchPromises);

  for (const results of searchResults) {
    for (const place of results) {
      if (!place.place_id || seenIds.has(place.place_id)) continue;
      seenIds.add(place.place_id);

      const photoUrl = place.photos?.[0]?.getUrl({ maxWidth: 400, maxHeight: 300 });

      allResults.push({
        id: place.place_id,
        name: place.name || 'Unknown Place',
        address: place.vicinity || '',
        rating: place.rating,
        userRatingCount: place.user_ratings_total,
        types: place.types || [],
        location: {
          lat: place.geometry?.location?.lat() || 0,
          lng: place.geometry?.location?.lng() || 0,
        },
        photoUrl,
        priceLevel: place.price_level,
        isOpen: place.opening_hours?.isOpen(),
      });
    }
  }

  // Sort by rating (descending), preferring places with more reviews
  allResults.sort((a, b) => {
    const scoreA = (a.rating || 0) * Math.log10((a.userRatingCount || 1) + 1);
    const scoreB = (b.rating || 0) * Math.log10((b.userRatingCount || 1) + 1);
    return scoreB - scoreA;
  });

  return allResults.slice(0, 15);
}
