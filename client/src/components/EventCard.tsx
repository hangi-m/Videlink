import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, MapPin, Clock, Plus, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Event } from "@shared/schema";

interface EventCardProps {
  event: Event;
  onAddToRoute?: (eventId: string) => void;
  onToggleSave?: (eventId: string) => void;
  onViewDetails?: (eventId: string) => void;
  isSaved?: boolean;
  isInRoute?: boolean;
}

const MOOD_COLORS: Record<string, string> = {
  healing: "bg-green-100 text-green-700 border-green-200",
  modern: "bg-blue-100 text-blue-700 border-blue-200",
  retro: "bg-pink-100 text-pink-700 border-pink-200",
  family: "bg-orange-100 text-orange-700 border-orange-200",
  experimental: "bg-purple-100 text-purple-700 border-purple-200",
  classic: "bg-yellow-100 text-yellow-700 border-yellow-200",
  outdoor: "bg-emerald-100 text-emerald-700 border-emerald-200",
  minimal: "bg-slate-100 text-slate-700 border-slate-200"
};

const MOOD_LABELS: Record<string, string> = {
  healing: "힐링",
  modern: "모던",
  retro: "레트로",
  family: "가족",
  experimental: "실험적",
  classic: "클래식",
  outdoor: "야외",
  minimal: "미니멀"
};

export default function EventCard({ 
  event, 
  onAddToRoute, 
  onToggleSave, 
  onViewDetails,
  isSaved = false,
  isInRoute = false
}: EventCardProps) {
  const [imageError, setImageError] = useState(false);

  const handleAddToRoute = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToRoute?.(event.id);
  };

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSave?.(event.id);
  };

  const handleCardClick = () => {
    onViewDetails?.(event.id);
  };

  return (
    <Card 
      className="card-hover cursor-pointer overflow-hidden"
      onClick={handleCardClick}
      data-testid={`card-event-${event.id}`}
    >
      {/* Event Image */}
      <div className="relative h-48 bg-gray-100">
        {event.imageUrl && !imageError ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
            data-testid={`img-event-${event.id}`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">이벤트 이미지</p>
            </div>
          </div>
        )}
        
        {/* Save Button Overlay */}
        <button
          onClick={handleToggleSave}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-md transition-colors ${
            isSaved 
              ? 'bg-red-500 text-white' 
              : 'bg-white/90 hover:bg-white text-gray-600'
          }`}
          data-testid={`button-save-${event.id}`}
          aria-label={isSaved ? "저장 취소" : "저장하기"}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <CardContent className="p-4">
        {/* Title and Venue */}
        <div className="mb-3">
          <h3 
            className="font-semibold text-lg line-clamp-2 text-gray-900 mb-1"
            data-testid={`text-title-${event.id}`}
          >
            {event.title}
          </h3>
          <div className="flex items-center text-gray-600 text-sm mb-2">
            <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
            <span className="truncate" data-testid={`text-venue-${event.id}`}>
              {event.venue}
            </span>
          </div>
        </div>

        {/* Description */}
        <p 
          className="text-gray-600 text-sm line-clamp-2 mb-3"
          data-testid={`text-description-${event.id}`}
        >
          {event.description}
        </p>

        {/* Date and Time */}
        <div className="flex items-center text-gray-500 text-sm mb-3">
          <Clock className="w-4 h-4 mr-1" />
          <span data-testid={`text-date-${event.id}`}>
            {format(new Date(event.startsAt), 'M월 d일 (E) HH:mm', { locale: ko })}
          </span>
        </div>

        {/* Mood Badges */}
        <div className="flex flex-wrap gap-1 mb-4">
          {event.moods.map((mood, index) => (
            <Badge
              key={index}
              variant="outline"
              className={`text-xs ${MOOD_COLORS[mood] || 'bg-gray-100 text-gray-600'}`}
              data-testid={`badge-mood-${mood}`}
            >
              {MOOD_LABELS[mood] || mood}
            </Badge>
          ))}
        </div>

        {/* Action Button */}
        <Button
          onClick={handleAddToRoute}
          disabled={isInRoute}
          className={`w-full ${
            isInRoute 
              ? 'bg-green-100 text-green-700 hover:bg-green-100' 
              : ''
          }`}
          variant={isInRoute ? 'outline' : 'default'}
          data-testid={`button-add-route-${event.id}`}
        >
          {isInRoute ? (
            <>
              <div className="w-4 h-4 mr-2 rounded-full bg-green-500" />
              동선에 추가됨
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              동선에 추가
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}