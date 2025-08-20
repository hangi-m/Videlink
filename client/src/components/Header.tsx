import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Filter, Settings } from "lucide-react";
import { MoodChips } from "./MoodChips";
import type { Mood } from "@/types";

interface HeaderProps {
  selectedMoods: Mood[];
  onMoodChange: (moods: Mood[]) => void;
  onLocationChange: (location: string) => void;
  onFilterClick: () => void;
  onCreateRouteClick: () => void;
  location?: string;
  user?: {
    name?: string;
    profileImageUrl?: string;
  };
}

export function Header({
  selectedMoods,
  onMoodChange,
  onLocationChange,
  onFilterClick,
  onCreateRouteClick,
  location,
  user
}: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent-mint rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <span className="text-xl font-bold text-gray-900">vibelink</span>
            </div>
            
            {/* Location Search */}
            <div className="hidden md:flex items-center space-x-2 bg-gray-50 rounded-full px-4 py-2 min-w-[200px]">
              <MapPin className="w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="서울, 강남구"
                value={location || ""}
                onChange={(e) => onLocationChange(e.target.value)}
                className="bg-transparent border-none outline-none text-sm flex-1 p-0 h-auto focus-visible:ring-0"
                data-testid="input-location"
              />
            </div>
          </div>

          {/* Mood Chips */}
          <div className="hidden lg:flex items-center">
            <MoodChips
              selectedMoods={selectedMoods}
              onMoodChange={onMoodChange}
              size="sm"
            />
          </div>

          {/* Filters and User */}
          <div className="flex items-center space-x-4">
            {/* Filter Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onFilterClick}
              className="flex items-center space-x-2"
              data-testid="button-filter"
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:block">필터</span>
            </Button>

            {/* Create Route CTA */}
            <Button
              onClick={onCreateRouteClick}
              className="bg-primary hover:bg-primary/90 text-white"
              data-testid="button-create-route"
            >
              동선 만들기
            </Button>

            {/* User Profile */}
            <div className="flex items-center space-x-3">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user?.profileImageUrl} />
                <AvatarFallback>
                  {user?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-900">
                  {user?.name || '게스트'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
