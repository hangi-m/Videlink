import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Route, 
  MapPin, 
  Clock, 
  Share2, 
  Calendar,
  Download,
  Trash2,
  ArrowRight,
  Navigation
} from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Event } from "@shared/schema";

interface RoutePanelProps {
  selectedEvents: Event[];
  onRemoveFromRoute?: (eventId: string) => void;
  onClearRoute?: () => void;
  onShareRoute?: () => void;
  onExportCalendar?: () => void;
  onOptimizeRoute?: () => void;
}

// Sample routes for empty state
const SAMPLE_ROUTES = [
  {
    title: "힐링 코스",
    description: "마음의 평화를 찾는 하루",
    events: ["한옥마을 전통차", "템플스테이", "도심 속 정원"],
    duration: "4시간",
    color: "bg-green-100 text-green-700"
  },
  {
    title: "모던 아트 투어",
    description: "현대 예술의 세계로",
    events: ["시립미술관", "갤러리 현대", "아트센터"],
    duration: "6시간", 
    color: "bg-blue-100 text-blue-700"
  },
  {
    title: "가족 나들이",
    description: "온 가족이 함께 즐기는",
    events: ["한강공원", "어린이박물관", "놀이공원"],
    duration: "8시간",
    color: "bg-orange-100 text-orange-700"
  }
];

export default function RoutePanel({
  selectedEvents,
  onRemoveFromRoute,
  onClearRoute,
  onShareRoute,
  onExportCalendar,
  onOptimizeRoute
}: RoutePanelProps) {
  const [optimizedRoute, setOptimizedRoute] = useState<string[]>([]);

  const handleOptimizeRoute = () => {
    // Mock route optimization - in real app this would call API
    const shuffled = [...selectedEvents.map(e => e.id)].sort(() => Math.random() - 0.5);
    setOptimizedRoute(shuffled);
    onOptimizeRoute?.();
  };

  const handleShareRoute = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Vibelink 추천 동선',
        text: `${selectedEvents.length}개의 이벤트로 구성된 맞춤 동선을 확인해보세요!`,
        url: window.location.href
      });
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('동선 링크가 클립보드에 복사되었습니다!');
    }
    onShareRoute?.();
  };

  const handleExportCalendar = () => {
    // Generate ICS file content
    const icsContent = generateICSContent(selectedEvents);
    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vibelink-events.ics';
    a.click();
    
    URL.revokeObjectURL(url);
    onExportCalendar?.();
  };

  // Empty state with sample routes
  if (selectedEvents.length === 0) {
    return (
      <div className="w-full" data-testid="route-panel-empty">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Route className="w-5 h-5" />
              동선 만들기
            </CardTitle>
            <CardDescription>
              이벤트를 선택해서 나만의 동선을 만들어보세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-gray-600 text-center mb-4">
                추천 동선 샘플을 확인해보세요
              </p>
              
              {SAMPLE_ROUTES.map((route, index) => (
                <Card 
                  key={index} 
                  className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                  data-testid={`sample-route-${index}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={route.color}>
                          {route.title}
                        </Badge>
                        <span className="text-xs text-gray-500">{route.duration}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{route.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {route.events.map((event, eventIndex) => (
                          <span 
                            key={eventIndex}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                          >
                            {event}
                          </span>
                        ))}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 ml-2" />
                  </div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Active route panel
  return (
    <div className="w-full" data-testid="route-panel-active">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Route className="w-5 h-5" />
              나의 동선 ({selectedEvents.length})
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClearRoute}
              data-testid="button-clear-route"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <CardDescription>
            총 {selectedEvents.length}개 이벤트 • 예상 소요시간: {selectedEvents.length * 2}시간
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Route optimization */}
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleOptimizeRoute}
              className="flex-1"
              data-testid="button-optimize-route"
            >
              <Navigation className="w-4 h-4 mr-2" />
              최적 경로
            </Button>
          </div>
          
          <Separator />

          {/* Event list */}
          <div className="space-y-3">
            {selectedEvents.map((event, index) => (
              <div 
                key={event.id}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                data-testid={`route-item-${event.id}`}
              >
                <div className="flex items-center justify-center w-6 h-6 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                  {index + 1}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{event.title}</h4>
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <MapPin className="w-3 h-3 mr-1" />
                    <span className="truncate">{event.venue}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <Clock className="w-3 h-3 mr-1" />
                    <span>{format(new Date(event.startsAt), 'HH:mm', { locale: ko })}</span>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveFromRoute?.(event.id)}
                  data-testid={`button-remove-${event.id}`}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>

          <Separator />

          {/* Action buttons */}
          <div className="space-y-2">
            <Button 
              className="w-full"
              onClick={handleShareRoute}
              data-testid="button-share-route"
            >
              <Share2 className="w-4 h-4 mr-2" />
              동선 공유하기
            </Button>
            
            <Button 
              variant="outline"
              className="w-full"
              onClick={handleExportCalendar}
              data-testid="button-export-calendar"
            >
              <Calendar className="w-4 h-4 mr-2" />
              일정으로 내보내기
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Helper function to generate ICS content
function generateICSContent(events: Event[]): string {
  const now = new Date();
  const icsEvents = events.map(event => {
    const startDate = new Date(event.startsAt);
    const endDate = new Date(event.endsAt);
    
    return [
      'BEGIN:VEVENT',
      `UID:${event.id}@vibelink.app`,
      `DTSTART:${formatDateForICS(startDate)}`,
      `DTEND:${formatDateForICS(endDate)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description}`,
      `LOCATION:${event.venue}, ${event.address}`,
      'END:VEVENT'
    ].join('\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vibelink//Event Calendar//KO',
    'CALSCALE:GREGORIAN',
    ...icsEvents,
    'END:VCALENDAR'
  ].join('\n');
}

function formatDateForICS(date: Date | null): string {
  if (!date) return '';
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}