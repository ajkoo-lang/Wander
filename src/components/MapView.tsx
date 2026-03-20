import { useCallback, useEffect, useRef } from 'react';
import { Map, useMap, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import type { PlaceResult, UserLocation } from '../types';

interface MapViewProps {
  center: UserLocation;
  places: PlaceResult[];
  selectedPlaceId: string | null;
  onPlaceSelect: (id: string) => void;
  onMapReady: (map: google.maps.Map) => void;
}

function MapContent({ center, places, selectedPlaceId, onPlaceSelect, onMapReady }: MapViewProps) {
  const map = useMap();
  const reportedRef = useRef(false);

  useEffect(() => {
    if (map && !reportedRef.current) {
      reportedRef.current = true;
      onMapReady(map);
    }
  }, [map, onMapReady]);

  // Pan to selected place
  useEffect(() => {
    if (!map || !selectedPlaceId) return;
    const place = places.find(p => p.id === selectedPlaceId);
    if (place) {
      map.panTo(place.location);
    }
  }, [map, selectedPlaceId, places]);

  // Fit bounds when places change
  const fitBounds = useCallback(() => {
    if (!map || places.length === 0) return;
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(center);
    places.forEach(p => bounds.extend(p.location));
    map.fitBounds(bounds, 60);
  }, [map, places, center]);

  useEffect(() => {
    fitBounds();
  }, [fitBounds]);

  return (
    <>
      {/* User location marker */}
      <AdvancedMarker position={center}>
        <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg
                        ring-4 ring-blue-500/20 animate-pulse" />
      </AdvancedMarker>

      {/* Place markers */}
      {places.map((place) => {
        const isSelected = place.id === selectedPlaceId;
        return (
          <AdvancedMarker
            key={place.id}
            position={place.location}
            onClick={() => onPlaceSelect(place.id)}
          >
            <Pin
              background={isSelected ? '#e07a5f' : '#3d405b'}
              borderColor={isSelected ? '#c96a51' : '#2d2f45'}
              glyphColor="white"
              scale={isSelected ? 1.3 : 1}
            />
          </AdvancedMarker>
        );
      })}
    </>
  );
}

export function MapView(props: MapViewProps) {
  return (
    <div className="w-full h-full rounded-2xl overflow-hidden shadow-lg border border-[var(--color-warm-200)]">
      <Map
        defaultCenter={props.center}
        defaultZoom={14}
        mapId="wander-map"
        gestureHandling="greedy"
        disableDefaultUI={false}
        zoomControl={true}
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={false}
        style={{ width: '100%', height: '100%' }}
      >
        <MapContent {...props} />
      </Map>
    </div>
  );
}
