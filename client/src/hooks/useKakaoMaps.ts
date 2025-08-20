import { useState, useEffect, useRef } from "react";
import { loadKakaoMaps, createMoodMarkerImage } from "@/lib/kakao";
import type { KakaoMap, Event } from "@/types";

interface UseKakaoMapsProps {
  center?: { lat: number; lng: number };
  level?: number;
  onBoundsChanged?: (bounds: any) => void;
  onMarkerClick?: (eventId: string) => void;
}

export function useKakaoMaps({
  center = { lat: 37.5665, lng: 126.9780 }, // Seoul City Hall
  level = 5,
  onBoundsChanged,
  onMarkerClick
}: UseKakaoMapsProps = {}) {
  const [map, setMap] = useState<KakaoMap | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [markers, setMarkers] = useState<any[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);
  const clustererRef = useRef<any>(null);

  // Initialize Kakao Maps
  useEffect(() => {
    loadKakaoMaps()
      .then(() => {
        if (mapRef.current && !map) {
          const mapInstance = new window.kakao.maps.Map(mapRef.current, {
            center: new window.kakao.maps.LatLng(center.lat, center.lng),
            level: level
          });

          // Initialize clusterer
          const clusterer = new window.kakao.maps.MarkerClusterer({
            map: mapInstance,
            averageCenter: true,
            minLevel: 6,
            disableClickZoom: true,
            gridSize: 60,
            calculator: [10, 30, 50],
            styles: [{
              width: '40px',
              height: '40px',
              background: 'rgba(139, 205, 243, 0.8)',
              borderRadius: '20px',
              color: '#fff',
              textAlign: 'center',
              lineHeight: '40px',
              fontSize: '14px',
              fontWeight: 'bold'
            }]
          });

          clustererRef.current = clusterer;

          // Add bounds change listener
          if (onBoundsChanged) {
            window.kakao.maps.event.addListener(mapInstance, 'bounds_changed', () => {
              const bounds = mapInstance.getBounds();
              onBoundsChanged(bounds);
            });

            window.kakao.maps.event.addListener(mapInstance, 'zoom_changed', () => {
              const bounds = mapInstance.getBounds();
              onBoundsChanged(bounds);
            });
          }

          setMap(mapInstance);
          setIsLoaded(true);
        }
      })
      .catch(error => {
        console.error('Failed to load Kakao Maps:', error);
      });
  }, [center.lat, center.lng, level, onBoundsChanged]);

  // Update markers
  const updateMarkers = (events: Event[]) => {
    if (!map || !clustererRef.current) return;

    // Clear existing markers
    clustererRef.current.clear();
    setMarkers([]);

    // Create new markers
    const newMarkers = events.map(event => {
      const position = new window.kakao.maps.LatLng(
        parseFloat(event.lat), 
        parseFloat(event.lng)
      );

      const primaryMood = event.moods[0] || 'modern';
      const markerImage = createMoodMarkerImage(primaryMood);

      const marker = new window.kakao.maps.Marker({
        position: position,
        image: markerImage,
        clickable: true
      });

      // Add click event
      if (onMarkerClick) {
        window.kakao.maps.event.addListener(marker, 'click', () => {
          onMarkerClick(event.id);
        });
      }

      // Add info window on hover
      const infoWindow = new window.kakao.maps.InfoWindow({
        content: `
          <div style="padding: 8px; min-width: 150px;">
            <strong style="color: #333;">${event.title}</strong>
            <br />
            <span style="color: #666; font-size: 12px;">${event.venue || ''}</span>
          </div>
        `,
        removable: false
      });

      window.kakao.maps.event.addListener(marker, 'mouseover', () => {
        infoWindow.open(map, marker);
      });

      window.kakao.maps.event.addListener(marker, 'mouseout', () => {
        infoWindow.close();
      });

      return { marker, event };
    });

    // Add markers to clusterer
    clustererRef.current.addMarkers(newMarkers.map(m => m.marker));
    setMarkers(newMarkers);
  };

  // Highlight specific marker
  const highlightMarker = (eventId: string) => {
    const targetMarker = markers.find(m => m.event.id === eventId);
    if (targetMarker && map) {
      const position = targetMarker.marker.getPosition();
      map.setCenter(position);
      
      // Add bounce animation
      targetMarker.marker.setAnimation(1); // BOUNCE
      setTimeout(() => {
        targetMarker.marker.setAnimation(null);
      }, 1000);
    }
  };

  // Center map on coordinates
  const centerMap = (lat: number, lng: number, zoomLevel?: number) => {
    if (map) {
      const position = new window.kakao.maps.LatLng(lat, lng);
      map.setCenter(position);
      if (zoomLevel !== undefined) {
        map.setLevel(zoomLevel);
      }
    }
  };

  // Get current map bounds
  const getBounds = () => {
    if (!map) return null;
    return map.getBounds();
  };

  return {
    mapRef,
    map,
    isLoaded,
    markers,
    updateMarkers,
    highlightMarker,
    centerMap,
    getBounds
  };
}
