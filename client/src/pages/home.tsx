import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { 
  Heart, 
  MapPin, 
  Filter, 
  Route, 
  Search, 
  Plus,
  Settings,
  Bell,
  User,
  Calendar
} from "lucide-react";
import type { Event, Mood } from "@shared/schema";
import { MapView } from "@/components/MapView";
import EventCard from "@/components/EventCard";
import RoutePanel from "@/components/RoutePanel";

// Mood options with Korean labels
const MOOD_OPTIONS: { value: Mood; label: string; color: string }[] = [
  { value: "healing", label: "힐링", color: "bg-green-100 text-green-700" },
  { value: "modern", label: "모던", color: "bg-blue-100 text-blue-700" },
  { value: "retro", label: "레트로", color: "bg-pink-100 text-pink-700" },
  { value: "family", label: "가족", color: "bg-orange-100 text-orange-700" },
  { value: "experimental", label: "실험적", color: "bg-purple-100 text-purple-700" },
  { value: "classic", label: "클래식", color: "bg-yellow-100 text-yellow-700" },
  { value: "outdoor", label: "야외", color: "bg-emerald-100 text-emerald-700" },
  { value: "minimal", label: "미니멀", color: "bg-slate-100 text-slate-700" }
];

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [selectedMoods, setSelectedMoods] = useState<Mood[]>([]);
  const [selectedEvents, setSelectedEvents] = useState<Event[]>([]);
  const [savedEventIds, setSavedEventIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [currentLocation, setCurrentLocation] = useState("서울, 강남구");

  // Load user preferences from onboarding
  useEffect(() => {
    const savedMoods = localStorage.getItem('user_moods');
    if (savedMoods) {
      setSelectedMoods(JSON.parse(savedMoods));
    }
  }, []);

  // Fetch events
  const { data: eventsData, isLoading, error } = useQuery({
    queryKey: ['/api/events', { moods: selectedMoods }],
    enabled: true
  });

  const events = eventsData?.events || eventsData || [];
  const filteredEvents = events.filter((event: Event) =>
    searchQuery === "" || 
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Event handlers
  const handleMoodToggle = (mood: Mood) => {
    setSelectedMoods(prev => 
      prev.includes(mood) 
        ? prev.filter(m => m !== mood)
        : [...prev, mood]
    );
  };

  const handleAddToRoute = (eventId: string) => {
    const event = events.find((e: Event) => e.id === eventId);
    if (event && !selectedEvents.some(e => e.id === eventId)) {
      setSelectedEvents(prev => [...prev, event]);
    }
  };

  const handleRemoveFromRoute = (eventId: string) => {
    setSelectedEvents(prev => prev.filter(e => e.id !== eventId));
  };

  const handleToggleSave = (eventId: string) => {
    setSavedEventIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(eventId)) {
        newSet.delete(eventId);
      } else {
        newSet.add(eventId);
      }
      return newSet;
    });
  };

  const handleViewDetails = (eventId: string) => {
    setLocation(`/event/${eventId}`);
  };

  const handleClearRoute = () => {
    setSelectedEvents([]);
  };

  // Check if first-time user needs onboarding
  const shouldShowOnboarding = selectedMoods.length === 0 && !localStorage.getItem('user_moods');
  
  if (shouldShowOnboarding) {
    setLocation('/onboarding');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fixed Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          {/* Top row - Brand and actions */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Heart className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold text-gray-900">Vibelink</h1>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Location selector */}
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-600"
                data-testid="button-location"
              >
                <MapPin className="w-4 h-4 mr-1" />
                {currentLocation}
              </Button>
              
              {/* Route CTA with badge */}
              {selectedEvents.length > 0 && (
                <Button 
                  size="sm"
                  className="relative"
                  data-testid="button-route-cta"
                >
                  <Route className="w-4 h-4 mr-1" />
                  동선 만들기
                  <Badge 
                    className="absolute -top-2 -right-2 bg-red-500 text-white min-w-[20px] h-5 text-xs"
                    data-testid="badge-route-count"
                  >
                    {selectedEvents.length}
                  </Badge>
                </Button>
              )}
              
              {/* User actions */}
              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-profile">
                <User className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Search and mood chips row */}
          <div className="space-y-3">
            {/* Search bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="이벤트, 장소, 키워드 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4"
                data-testid="input-search"
              />
            </div>

            {/* Mood chips - horizontal scroll */}
            <div className="flex items-center gap-2">
              <ScrollArea className="w-full">
                <div className="flex gap-2 pb-2" data-testid="mood-chips-container">
                  {MOOD_OPTIONS.map((mood) => (
                    <Button
                      key={mood.value}
                      variant="outline"
                      size="sm"
                      onClick={() => handleMoodToggle(mood.value)}
                      className={`whitespace-nowrap ${
                        selectedMoods.includes(mood.value)
                          ? `${mood.color} border-current`
                          : 'bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                      data-testid={`mood-chip-${mood.value}`}
                    >
                      {mood.label}
                    </Button>
                  ))}
                </div>
              </ScrollArea>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                data-testid="button-filters"
              >
                <Filter className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Events List - Left side */}
          <div className="lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  이벤트 ({filteredEvents.length})
                </h2>
                <Button variant="ghost" size="sm" data-testid="button-sort">
                  <Settings className="w-4 h-4 mr-1" />
                  정렬
                </Button>
              </div>

              {isLoading && (
                <div className="space-y-4" data-testid="loading-skeleton">
                  {[1, 2, 3].map(i => (
                    <Card key={i} className="p-4">
                      <div className="animate-pulse">
                        <div className="h-48 bg-gray-200 rounded mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {error && (
                <Card className="p-8 text-center" data-testid="error-state">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    이벤트를 불러올 수 없습니다
                  </h3>
                  <p className="text-gray-600 mb-4">
                    네트워크 연결을 확인해주세요
                  </p>
                  <Button onClick={() => window.location.reload()}>
                    다시 시도
                  </Button>
                </Card>
              )}

              {!isLoading && !error && filteredEvents.length === 0 && (
                <Card className="p-8 text-center" data-testid="empty-state">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    검색 결과가 없습니다
                  </h3>
                  <p className="text-gray-600 mb-4">
                    다른 키워드나 분위기를 선택해보세요
                  </p>
                  <Button 
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedMoods([]);
                    }}
                  >
                    필터 초기화
                  </Button>
                </Card>
              )}

              <ScrollArea className="h-[calc(100vh-300px)]">
                <div className="space-y-4" data-testid="events-list">
                  {filteredEvents.map((event: Event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onAddToRoute={handleAddToRoute}
                      onToggleSave={handleToggleSave}
                      onViewDetails={handleViewDetails}
                      isSaved={savedEventIds.has(event.id)}
                      isInRoute={selectedEvents.some(e => e.id === event.id)}
                    />
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>

          {/* Route Panel - Center */}
          <div className="lg:col-span-4">
            <RoutePanel
              selectedEvents={selectedEvents}
              onRemoveFromRoute={handleRemoveFromRoute}
              onClearRoute={handleClearRoute}
            />
          </div>

          {/* Map - Right side */}
          <div className="lg:col-span-3">
            <div className="sticky top-24">
              <Card>
                <CardContent className="p-0">
                  <MapView 
                    events={filteredEvents}
                    selectedEvents={selectedEvents}
                    className="h-96 rounded-lg"
                  />
                </CardContent>
              </Card>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}