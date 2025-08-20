import { useParams, Link } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Share, 
  Navigation, 
  Calendar, 
  MapPin, 
  Clock,
  Download,
  Route
} from "lucide-react";
import { useItinerary, useDownloadICS } from "@/hooks/useEvents";
import { generateKakaoMapLink, shareToKakao } from "@/lib/kakao";
import { analytics } from "@/lib/analytics";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import EventCard from "@/components/EventCard";
import type { Mood } from "@/types";

const MOOD_CONFIG: Record<Mood, { label: string; emoji: string; color: string }> = {
  healing: { label: "힐링", emoji: "🌿", color: "bg-mood-healing text-gray-700" },
  modern: { label: "모던", emoji: "🏢", color: "bg-mood-modern text-gray-700" },
  retro: { label: "레트로", emoji: "📻", color: "bg-mood-retro text-gray-700" },
  family: { label: "패밀리", emoji: "👨‍👩‍👧‍👦", color: "bg-mood-family text-gray-700" },
  experimental: { label: "실험적", emoji: "🎨", color: "bg-mood-experimental text-gray-700" },
  classic: { label: "클래식", emoji: "🎭", color: "bg-mood-classic text-gray-700" },
  outdoor: { label: "야외", emoji: "🌳", color: "bg-mood-outdoor text-gray-700" },
  minimal: { label: "미니멀", emoji: "⚪", color: "bg-mood-minimal text-gray-700" }
};

export default function ItineraryDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  
  const { data, isLoading, error } = useItinerary(id);
  const downloadICS = useDownloadICS();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">동선을 찾을 수 없습니다</h1>
          <p className="text-gray-600 mb-4">요청하신 동선이 존재하지 않거나 삭제되었습니다.</p>
          <Link href="/">
            <Button data-testid="button-back-home">홈으로 돌아가기</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { itinerary, events } = data;

  const handleShare = () => {
    const url = window.location.href;
    shareToKakao({
      url,
      title: itinerary.title || '나만의 동선',
      description: `${events.length}개 장소로 구성된 특별한 동선을 확인해보세요!`,
      imageUrl: events[0]?.imageUrl
    });
    analytics.shareKakao('itinerary', itinerary.id);
  };

  const handleDownloadCalendar = () => {
    downloadICS.mutate({ type: "itinerary", id: itinerary.id });
  };

  const handleDirectionsForRoute = () => {
    if (events.length === 0) return;
    
    // Generate Kakao Map route URL with multiple waypoints
    const firstEvent = events[0];
    const mapUrl = generateKakaoMapLink(
      parseFloat(firstEvent.lat),
      parseFloat(firstEvent.lng),
      firstEvent.title
    );
    window.open(mapUrl, '_blank');
  };

  const formatDuration = (duration: string) => {
    const minutes = parseInt(duration);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0) {
      return `${hours}시간 ${remainingMinutes}분`;
    }
    return `${minutes}분`;
  };

  const formatDistance = (distance: string) => {
    const km = parseFloat(distance);
    if (km < 1) {
      return `${Math.round(km * 1000)}m`;
    }
    return `${km.toFixed(1)}km`;
  };

  const getAllMoods = () => {
    const moodSet = new Set<Mood>();
    events.forEach(event => {
      event.moods.forEach(mood => moodSet.add(mood));
    });
    return Array.from(moodSet);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-2"
                  data-testid="button-back"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent-mint rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">V</span>
                </div>
                <span className="text-xl font-bold text-gray-900">vibelink</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="flex items-center space-x-2"
                data-testid="button-share-itinerary"
              >
                <Share className="w-4 h-4" />
                <span className="hidden sm:block">공유</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Itinerary Header */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3 mb-2">
                  <Route className="w-6 h-6 text-primary" />
                  <CardTitle className="text-2xl" data-testid="text-itinerary-title">
                    {itinerary.title || '나만의 동선'}
                  </CardTitle>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {getAllMoods().map((mood) => {
                    const config = MOOD_CONFIG[mood];
                    return (
                      <Badge key={mood} className={cn("text-sm font-medium", config.color)}>
                        <span className="mr-1">{config.emoji}</span>
                        {config.label}
                      </Badge>
                    );
                  })}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{events.length}</div>
                    <div className="text-sm text-gray-600">개 장소</div>
                  </div>
                  
                  {itinerary.totalDistance && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {formatDistance(itinerary.totalDistance)}
                      </div>
                      <div className="text-sm text-gray-600">총 거리</div>
                    </div>
                  )}
                  
                  {itinerary.totalDuration && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {formatDuration(itinerary.totalDuration)}
                      </div>
                      <div className="text-sm text-gray-600">예상 시간</div>
                    </div>
                  )}
                  
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {itinerary.mode === 'walk' ? '🚶‍♂️' : '🚗'}
                    </div>
                    <div className="text-sm text-gray-600">
                      {itinerary.mode === 'walk' ? '도보' : '자동차'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Route Events */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">동선 구성</h3>
              {events.map((event, index) => (
                <div key={event.id} className="relative">
                  {/* Step Indicator */}
                  <div className="absolute left-4 -top-2 z-10">
                    <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                  </div>
                  
                  {/* Connection Line */}
                  {index < events.length - 1 && (
                    <div className="absolute left-7 top-8 w-0.5 h-16 bg-gray-200 z-0" />
                  )}
                  
                  {/* Event Card */}
                  <div className="ml-16">
                    <EventCard
                      event={event}
                      onClick={(eventId) => {
                        window.location.href = `/event/${eventId}`;
                      }}
                      data-testid={`route-event-${index}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Action Buttons */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <Button
                  onClick={handleDirectionsForRoute}
                  className="w-full bg-primary hover:bg-primary/90 flex items-center space-x-2"
                  data-testid="button-directions-route"
                >
                  <Navigation className="w-4 h-4" />
                  <span>전체 길찾기</span>
                </Button>

                <Button
                  onClick={handleDownloadCalendar}
                  variant="outline"
                  className="w-full flex items-center space-x-2"
                  disabled={downloadICS.isPending}
                  data-testid="button-calendar-itinerary"
                >
                  {downloadICS.isPending ? (
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>일정 추가</span>
                </Button>

                <Button
                  onClick={handleShare}
                  variant="outline"
                  className="w-full flex items-center space-x-2"
                  data-testid="button-share-sidebar"
                >
                  <Share className="w-4 h-4" />
                  <span>카카오톡 공유</span>
                </Button>
              </CardContent>
            </Card>

            {/* Route Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">동선 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">생성일</span>
                  <span className="text-sm font-medium">
                    {new Date(itinerary.createdAt).toLocaleDateString('ko-KR')}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">이동 방식</span>
                  <span className="text-sm font-medium">
                    {itinerary.mode === 'walk' ? '🚶‍♂️ 도보' : '🚗 자동차'}
                  </span>
                </div>
                
                {itinerary.totalDistance && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">총 거리</span>
                    <span className="text-sm font-medium">
                      {formatDistance(itinerary.totalDistance)}
                    </span>
                  </div>
                )}
                
                {itinerary.totalDuration && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">예상 시간</span>
                    <span className="text-sm font-medium">
                      {formatDuration(itinerary.totalDuration)}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Map Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">동선 미리보기</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={handleDirectionsForRoute}
                  data-testid="map-preview-route"
                >
                  <img
                    src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop"
                    alt="동선 미리보기"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2 text-center">
                  클릭하여 전체 동선 보기
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
