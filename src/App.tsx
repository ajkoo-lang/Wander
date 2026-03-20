import { useState, useCallback, useRef } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { MapPin, Loader2, List, Map as MapIcon, Frown, RefreshCw } from 'lucide-react';
import { Header } from './components/Header';
import { MoodInput } from './components/MoodInput';
import { MapView } from './components/MapView';
import { PlaceCard } from './components/PlaceCard';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { analyzeMood } from './moodEngine';
import { searchPlaces } from './placesService';
import type { PlaceResult, UserLocation } from './types';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

type AppState = 'welcome' | 'locating' | 'searching' | 'results' | 'error';
type MobileView = 'list' | 'map';

export default function App() {
  const [state, setState] = useState<AppState>('welcome');
  const [places, setPlaces] = useState<PlaceResult[]>([]);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [currentMood, setCurrentMood] = useState('');
  const [moodEmoji, setMoodEmoji] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [mobileView, setMobileView] = useState<MobileView>('list');
  const mapRef = useRef<google.maps.Map | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const handleSearch = useCallback(async (mood: string) => {
    setCurrentMood(mood);
    setState('locating');
    setPlaces([]);
    setSelectedPlaceId(null);
    setMobileView('list');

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
      setErrorMsg("We need your location to find places nearby. Please enable location access in your browser and try again.");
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
      setMoodEmoji(moodProfile.emoji);
      const results = await searchPlaces(map, location, moodProfile);

      if (results.length === 0) {
        setErrorMsg("We couldn't find places matching your mood nearby. Try describing something different!");
        setState('error');
        return;
      }

      setPlaces(results);
      setState('results');
    } catch {
      setErrorMsg('Something went wrong while searching. Please try again.');
      setState('error');
    }
  }, []);

  const handleReset = () => {
    setState('welcome');
    setPlaces([]);
    setSelectedPlaceId(null);
    setCurrentMood('');
    setMoodEmoji('');
    setErrorMsg('');
    setMobileView('list');
  };

  const handlePlaceSelect = (id: string) => {
    setSelectedPlaceId(id === selectedPlaceId ? null : id);

    // On mobile, when a place is selected from the map, switch to list to show details
    // When selected from list, scroll the card into view
    if (listRef.current) {
      const cardEl = listRef.current.querySelector(`[data-place-id="${id}"]`);
      cardEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <APIProvider apiKey={API_KEY} libraries={['places']}>
      <div className="min-h-screen min-h-[100dvh] flex flex-col bg-[var(--color-warm-50)]">
        <Header
          hasResults={state === 'results'}
          currentMood={currentMood}
          moodEmoji={moodEmoji}
          onReset={handleReset}
        />

        {/* ===== Welcome / Loading / Error states ===== */}
        {(state === 'welcome' || state === 'locating' || state === 'searching' || state === 'error') && (
          <div className="flex-1 flex flex-col items-center justify-center px-5 pb-24">
            {/* Hero */}
            <div className="mb-8 text-center animate-fade-in-up">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[var(--color-warm-800)] mb-3 leading-tight">
                Where will your<br />
                <span className="text-[var(--color-accent)] italic">mood</span> take you?
              </h1>
              <p className="text-base sm:text-lg text-[var(--color-warm-500)] max-w-md mx-auto leading-relaxed">
                Tell us how you're feeling and discover the perfect spots around you.
              </p>
            </div>

            <MoodInput
              onSubmit={handleSearch}
              isLoading={state === 'locating' || state === 'searching'}
            />

            {/* Loading states */}
            {state === 'locating' && (
              <div className="mt-10 flex flex-col items-center gap-2 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center">
                  <MapPin size={22} className="text-[var(--color-accent)] animate-bounce" />
                </div>
                <p className="text-sm text-[var(--color-warm-500)]">Finding your location...</p>
              </div>
            )}
            {state === 'searching' && (
              <div className="mt-10 flex flex-col items-center gap-2 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center">
                  <Loader2 size={22} className="text-[var(--color-accent)] animate-spin" />
                </div>
                <p className="text-sm text-[var(--color-warm-500)]">
                  Discovering places that match your vibe...
                </p>
              </div>
            )}

            {/* Error state */}
            {state === 'error' && (
              <div className="mt-10 flex flex-col items-center gap-3 animate-fade-in-up max-w-sm text-center">
                <div className="w-14 h-14 rounded-full bg-[var(--color-warm-100)] flex items-center justify-center">
                  <Frown size={24} className="text-[var(--color-warm-400)]" />
                </div>
                <p className="text-sm text-[var(--color-warm-600)] leading-relaxed">{errorMsg}</p>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium
                             text-[var(--color-accent)] hover:bg-[var(--color-accent)]/5
                             transition-colors cursor-pointer"
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===== Results state ===== */}
        {state === 'results' && userLocation && (
          <>
            {/* Mobile view toggle */}
            <div className="md:hidden flex items-center border-b border-[var(--color-warm-100)] bg-white">
              <button
                onClick={() => setMobileView('list')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors cursor-pointer
                           ${mobileView === 'list'
                             ? 'text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]'
                             : 'text-[var(--color-warm-400)]'
                           }`}
              >
                <List size={16} />
                List ({places.length})
              </button>
              <button
                onClick={() => setMobileView('map')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-colors cursor-pointer
                           ${mobileView === 'map'
                             ? 'text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]'
                             : 'text-[var(--color-warm-400)]'
                           }`}
              >
                <MapIcon size={16} />
                Map
              </button>
            </div>

            <div className="flex-1 flex flex-col md:flex-row gap-0 md:gap-4 md:px-4 md:pb-4 min-h-0 overflow-hidden">
              {/* Sidebar with place cards */}
              <div className={`md:w-80 lg:w-96 flex flex-col min-h-0
                              ${mobileView === 'list' ? 'flex' : 'hidden md:flex'}`}>
                {/* Results header */}
                <div className="px-4 md:px-1 py-3 flex items-center justify-between">
                  <p className="text-sm text-[var(--color-warm-500)]">
                    <span className="font-semibold text-[var(--color-warm-700)]">{places.length} places</span>
                    {' '}found {moodEmoji}
                  </p>
                </div>

                {/* Scrollable card list */}
                <div
                  ref={listRef}
                  className="flex-1 overflow-y-auto px-4 md:px-1 md:pr-2 space-y-3 pb-6
                             md:max-h-[calc(100dvh-120px)] stagger-children"
                >
                  {places.map((place) => (
                    <div key={place.id} data-place-id={place.id}>
                      <PlaceCard
                        place={place}
                        isSelected={place.id === selectedPlaceId}
                        onClick={() => handlePlaceSelect(place.id)}
                        userLocation={userLocation}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Map */}
              <div className={`flex-1 min-h-[300px] md:min-h-0 md:py-0
                              ${mobileView === 'map' ? 'flex' : 'hidden md:flex'}
                              ${mobileView === 'map' ? 'h-[calc(100dvh-110px)]' : ''}`}>
                <div className="w-full h-full md:pt-0 pt-0">
                  <MapView
                    center={userLocation}
                    places={places}
                    selectedPlaceId={selectedPlaceId}
                    onPlaceSelect={handlePlaceSelect}
                    onMapReady={handleMapReady}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Hidden map for Places API service (needed during search) */}
        {state === 'searching' && userLocation && (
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

        {/* Searching skeleton preview */}
        {state === 'searching' && (
          <div className="hidden md:block fixed bottom-0 left-0 w-80 lg:w-96 p-4 opacity-30 pointer-events-none">
            <LoadingSkeleton />
          </div>
        )}
      </div>
    </APIProvider>
  );
}
