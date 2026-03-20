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
      if ((map.getZoom() ?? 14) < 15) {
        map.setZoom(15);
      }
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
      <AdvancedMarker position={center} zIndex={1000}>
        <div className="relative">
          <div className="w-4 h-4 bg-blue-500 rounded-full border-[2.5px] border-white shadow-lg" />
          <div className="absolute inset-0 w-4 h-4 bg-blue-500 rounded-full animate-ping opacity-30" />
        </div>
      </AdvancedMarker>

      {/* Place markers */}
      {places.map((place) => {
        const isSelected = place.id === selectedPlaceId;
        return (
          <AdvancedMarker
            key={place.id}
            position={place.location}
            onClick={() => onPlaceSelect(place.id)}
            zIndex={isSelected ? 999 : 1}
          >
            {isSelected ? (
              <div className="animate-scale-in">
                <Pin
                  background="#e07a5f"
                  borderColor="#c96a51"
                  glyphColor="white"
                  scale={1.4}
                />
              </div>
            ) : (
              <Pin
                background="#3d405b"
                borderColor="#2d2f45"
                glyphColor="white"
                scale={1}
              />
            )}
          </AdvancedMarker>
        );
      })}
    </>
  );
}

export function MapView(props: MapViewProps) {
  return (
    <div className="w-full h-full rounded-2xl overflow-hidden shadow-lg border border-[var(--color-warm-200)]
                    animate-scale-in">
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
