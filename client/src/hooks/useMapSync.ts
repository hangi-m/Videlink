import { useEffect } from "react";
import type { Event } from "@/types";

interface UseMapSyncProps {
  events: Event[];
  updateMarkers: (events: Event[]) => void;
  highlightMarker: (eventId: string) => void;
  getBounds: () => any;
  onBoundsChange?: (params: {
    lat: number;
    lng: number;
    radius: number;
  }) => void;
}

export function useMapSync({
  events,
  updateMarkers,
  highlightMarker,
  getBounds,
  onBoundsChange
}: UseMapSyncProps) {
  
  // Update markers when events change
  useEffect(() => {
    if (events) {
      updateMarkers(events);
    }
  }, [events, updateMarkers]);

  // Handle card hover to highlight marker
  const handleCardHover = (eventId: string | null) => {
    if (eventId) {
      highlightMarker(eventId);
    }
  };

  // Handle marker click to focus card
  const handleMarkerClick = (eventId: string) => {
    const cardElement = document.querySelector(`[data-event-id="${eventId}"]`);
    if (cardElement) {
      cardElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      
      // Add temporary highlight
      cardElement.classList.add('ring-2', 'ring-primary');
      setTimeout(() => {
        cardElement.classList.remove('ring-2', 'ring-primary');
      }, 2000);
    }
  };

  // Handle bounds change to update search parameters
  const handleBoundsChanged = (bounds: any) => {
    if (!bounds || !onBoundsChange) return;

    try {
      const sw = bounds.getSouthWest();
      const ne = bounds.getNorthEast();
      
      // Calculate center and approximate radius
      const centerLat = (sw.getLat() + ne.getLat()) / 2;
      const centerLng = (sw.getLng() + ne.getLng()) / 2;
      
      // Calculate approximate radius in km
      const radius = calculateDistance(
        sw.getLat(), sw.getLng(),
        ne.getLat(), ne.getLng()
      ) / 2;

      onBoundsChange({
        lat: centerLat,
        lng: centerLng,
        radius: Math.min(radius, 50) // Cap at 50km
      });
    } catch (error) {
      console.error('Error handling bounds change:', error);
    }
  };

  return {
    handleCardHover,
    handleMarkerClick,
    handleBoundsChanged
  };
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
