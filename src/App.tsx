import { useState, useCallback, useRef } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { MapPin, Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { MoodInput } from './components/MoodInput';
import { MapView } from './components/MapView';
import { PlaceCard } from './components/PlaceCard';
import { analyzeMood } from './moodEngine';
import { searchPlaces } from './placesService';
import type { PlaceResult, UserLocation } from './types';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

type AppState = 'welcome' | 'locating' | 'searching' | 'results' | 'error';

export default function App() {
  const [state, setState] = useState<AppState>('welcome');
  const [places, setPlaces] = useState<PlaceResult[]>([]);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [currentMood, setCurrentMood] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const mapRef = useRef<google.maps.Map | null>(null);

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const handleSearch = useCallback(async (mood: string) => {
    setCurrentMood(mood);
    setState('locating');
    setPlaces([]);
    setSelectedPlaceId(null);

    // Get user location
    let location: UserLocation;
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });
      location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch {
      setErrorMsg('Please enable location access to discover places near you.');
      setState('error');
      return;
    }

    setUserLocation(location);
    setState('searching');

    // Wait for map to be available
    const waitForMap = (): Promise<google.maps.Map> => {
      return new Promise((resolve) => {
        const check = () => {
          if (mapRef.current) {
            resolve(mapRef.current);
          } else {
            setTimeout(check, 100);
          }
        };
        check();
      });
    };

    try {
      const map = await waitForMap();
      const moodProfile = analyzeMood(mood);
      const results = await searchPlaces(map, location, moodProfile);

      if (results.length === 0) {
        setErrorMsg('No places found matching your mood nearby. Try a different description!');
        setState('error');
        return;
      }

      setPlaces(results);
      setState('results');
    } catch {
      setErrorMsg('Something went wrong searching for places. Please try again.');
      setState('error');
    }
  }, []);

  const handleReset = () => {
    setState('welcome');
    setPlaces([]);
    setSelectedPlaceId(null);
    setCurrentMood('');
    setErrorMsg('');
  };

  return (
    <APIProvider apiKey={API_KEY} libraries={['places']}>
      <div className="min-h-screen flex flex-col">
        <Header hasResults={state === 'results'} onReset={handleReset} />

        {/* Welcome / Search State */}
        {(state === 'welcome' || state === 'locating' || state === 'searching' || state === 'error') && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 pb-20">
            <div className="mb-8 text-center">
              <h1 className="text-5xl md:text-6xl font-bold text-[var(--color-warm-800)] mb-3">
                Where will your<br />
                <span className="text-[var(--color-accent)]">mood</span> take you?
              </h1>
              <p className="text-lg text-[var(--color-warm-500)] max-w-md mx-auto">
                Describe how you're feeling, and we'll find the perfect spots nearby.
              </p>
            </div>

            <MoodInput
              onSubmit={handleSearch}
              isLoading={state === 'locating' || state === 'searching'}
            />

            {/* Loading states */}
            {state === 'locating' && (
              <div className="mt-8 flex items-center gap-3 text-[var(--color-warm-500)]">
                <MapPin size={18} className="animate-bounce" />
                <span>Finding your location...</span>
              </div>
            )}
            {state === 'searching' && (
              <div className="mt-8 flex items-center gap-3 text-[var(--color-warm-500)]">
                <Loader2 size={18} className="animate-spin" />
                <span>Discovering places for your mood...</span>
              </div>
            )}

            {/* Error */}
            {state === 'error' && (
              <div className="mt-8 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 max-w-md text-center">
                {errorMsg}
              </div>
            )}
          </div>
        )}

        {/* Results State */}
        {state === 'results' && userLocation && (
          <div className="flex-1 flex flex-col md:flex-row gap-4 px-4 pb-4 min-h-0">
            {/* Sidebar with place cards */}
            <div className="md:w-80 lg:w-96 flex flex-col min-h-0">
              <div className="mb-3 px-1">
                <p className="text-sm text-[var(--color-warm-500)]">
                  <span className="font-medium text-[var(--color-warm-700)]">{places.length} places</span>
                  {' '}found for "{currentMood}"
                </p>
              </div>
              <div className="flex-1 overflow-y-auto pr-1 space-y-3 pb-4
                              md:max-h-[calc(100vh-140px)]">
                {places.map((place) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    isSelected={place.id === selectedPlaceId}
                    onClick={() => setSelectedPlaceId(
                      place.id === selectedPlaceId ? null : place.id
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Map */}
            <div className="flex-1 min-h-[300px] md:min-h-0">
              <MapView
                center={userLocation}
                places={places}
                selectedPlaceId={selectedPlaceId}
                onPlaceSelect={(id) => setSelectedPlaceId(id === selectedPlaceId ? null : id)}
                onMapReady={handleMapReady}
              />
            </div>
          </div>
        )}

        {/* Hidden map for Places API service (needed before results) */}
        {(state === 'searching') && userLocation && (
          <div className="hidden">
            <MapView
              center={userLocation}
              places={[]}
              selectedPlaceId={null}
              onPlaceSelect={() => {}}
              onMapReady={handleMapReady}
            />
          </div>
        )}
      </div>
    </APIProvider>
  );
}
