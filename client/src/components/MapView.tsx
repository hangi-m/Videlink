import { Button } from "@/components/ui/button";
import { Plus, Minus, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import mapPlaceholderImage from '@assets/generated_images/Map_placeholder_image_4164ece1.png';
import type { Event } from "@/types";

interface MapViewProps {
  events: Event[];
  center?: { lat: number; lng: number };
  onBoundsChange?: (params: { lat: number; lng: number; radius: number }) => void;
  selectedMoods: string[];
  className?: string;
}

export function MapView({
  events,
  center,
  onBoundsChange,
  selectedMoods,
  className
}: MapViewProps) {
  return (
    <div className={cn("relative bg-gray-100 rounded-lg overflow-hidden", className)}>
      {/* Map Placeholder */}
      <div className="w-full h-full relative bg-gradient-to-br from-blue-100 to-green-100" style={{ minHeight: "400px" }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl opacity-30">🗺️</div>
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2 z-10">
        <Button
          variant="outline"
          size="icon"
          className="bg-white shadow-md hover:bg-gray-50 opacity-50 cursor-not-allowed"
          disabled
          data-testid="button-zoom-in"
        >
          <Plus className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="bg-white shadow-md hover:bg-gray-50 opacity-50 cursor-not-allowed"
          disabled
          data-testid="button-zoom-out"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="bg-white shadow-md hover:bg-gray-50 opacity-50 cursor-not-allowed"
          disabled
          data-testid="button-recenter"
        >
          <Navigation className="h-4 w-4" />
        </Button>
      </div>

      {/* Event count indicator */}
      {events.length > 0 && (
        <div className="absolute bottom-4 left-4 bg-white rounded-full px-3 py-1 shadow-md z-10">
          <span className="text-sm font-medium text-gray-700">
            {events.length}개 이벤트
          </span>
        </div>
      )}
    </div>
  );
}