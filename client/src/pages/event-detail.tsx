import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Calendar,
  Heart,
  Share2,
  Plus,
  ExternalLink,
  Navigation
} from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Event } from "@shared/schema";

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

export default function EventDetailPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  // Fetch event details - get single event from the events list for now
  const { data: eventsData, isLoading, error } = useQuery({
    queryKey: ['/api/events'],
    enabled: !!id
  });
  
  const events = eventsData?.events || [];
  const event = events.find((e: Event) => e.id === id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-6 w-32"></div>
            <div className="h-64 bg-gray-200 rounded mb-6"></div>
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2 w-2/3"></div>
            <div className="h-4 bg-gray-200 rounded mb-2 w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto text-center pt-12">
          <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            이벤트를 찾을 수 없습니다
          </h1>
          <p className="text-gray-600 mb-6">
            요청하신 이벤트가 존재하지 않거나 삭제되었습니다.
          </p>
          <Button onClick={() => setLocation('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            홈으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setLocation('/')}
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              뒤로
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" data-testid="button-save-event">
                <Heart className="w-4 h-4 mr-1" />
                저장
              </Button>
              <Button variant="outline" size="sm" data-testid="button-share">
                <Share2 className="w-4 h-4 mr-1" />
                공유
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Hero Image */}
            <Card className="overflow-hidden">
              <div className="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200">
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="w-full h-full object-cover"
                    data-testid="img-event-hero"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center text-gray-400">
                      <Calendar className="w-16 h-16 mx-auto mb-4" />
                      <p className="text-lg">이벤트 이미지</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Event Info */}
            <Card>
              <CardHeader>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {event.moods.map((mood, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className={`${MOOD_COLORS[mood] || 'bg-gray-100 text-gray-600'}`}
                        data-testid={`badge-mood-${mood}`}
                      >
                        {MOOD_LABELS[mood] || mood}
                      </Badge>
                    ))}
                  </div>
                  
                  <CardTitle className="text-2xl" data-testid="text-event-title">
                    {event.title}
                  </CardTitle>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <CardDescription 
                  className="text-base leading-relaxed"
                  data-testid="text-event-description"
                >
                  {event.description}
                </CardDescription>

                <Separator />

                {/* Event Details */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium" data-testid="text-venue">
                        {event.venue}
                      </p>
                      <p className="text-sm text-gray-600" data-testid="text-address">
                        {event.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium" data-testid="text-date">
                        {format(new Date(event.startsAt), 'yyyy년 M월 d일 (E)', { locale: ko })}
                      </p>
                      <p className="text-sm text-gray-600" data-testid="text-time">
                        {format(new Date(event.startsAt), 'HH:mm', { locale: ko })} - 
                        {format(new Date(event.endsAt), 'HH:mm', { locale: ko })}
                      </p>
                    </div>
                  </div>
                </div>

                {event.sourceUrl && (
                  <>
                    <Separator />
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.open(event.sourceUrl!, '_blank')}
                      data-testid="button-source"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      원본 페이지에서 보기
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">바로가기</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full"
                  data-testid="button-add-to-route"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  동선에 추가
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    const googleMapsUrl = `https://maps.google.com?q=${event.lat},${event.lng}`;
                    window.open(googleMapsUrl, '_blank');
                  }}
                  data-testid="button-directions"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  길찾기
                </Button>
              </CardContent>
            </Card>

            {/* Map Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">위치</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-48 bg-gray-100 rounded-b-lg flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <MapPin className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">지도 미리보기</p>
                    <p className="text-xs">(카카오맵 연동 예정)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}