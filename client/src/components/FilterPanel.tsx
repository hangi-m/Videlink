import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { MoodChips } from "./MoodChips";
import type { Mood } from "@/types";

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: {
    moods: Mood[];
    radius: number;
    dateRange?: { from: Date; to?: Date };
  };
  onFiltersChange: (filters: {
    moods: Mood[];
    radius: number;
    dateRange?: { from: Date; to?: Date };
  }) => void;
}

export function FilterPanel({ isOpen, onClose, filters, onFiltersChange }: FilterPanelProps) {
  if (!isOpen) return null;

  const handleMoodChange = (moods: Mood[]) => {
    onFiltersChange({ ...filters, moods });
  };

  const handleRadiusChange = (radius: number[]) => {
    onFiltersChange({ ...filters, radius: radius[0] });
  };

  const handleDateRangeChange = (range: { from: Date; to?: Date } | undefined) => {
    onFiltersChange({ ...filters, dateRange: range });
  };

  const clearFilters = () => {
    onFiltersChange({
      moods: [],
      radius: 10,
      dateRange: undefined
    });
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      {/* Panel */}
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[80vh] overflow-y-auto">
        <Card className="border-0 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg">필터</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
              data-testid="button-close-filter"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Mood Filter */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">분위기</Label>
              <MoodChips
                selectedMoods={filters.moods}
                onMoodChange={handleMoodChange}
                className="flex-wrap"
              />
            </div>

            {/* Radius Filter */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                반경: {filters.radius}km
              </Label>
              <Slider
                value={[filters.radius]}
                onValueChange={handleRadiusChange}
                max={50}
                min={1}
                step={1}
                className="w-full"
                data-testid="slider-radius"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>1km</span>
                <span>50km</span>
              </div>
            </div>

            {/* Date Range Filter */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">날짜 범위</Label>
              <div className="flex space-x-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "flex-1 justify-start text-left font-normal",
                        !filters.dateRange?.from && "text-muted-foreground"
                      )}
                      data-testid="button-date-from"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateRange?.from ? (
                        format(filters.dateRange.from, "PPP", { locale: ko })
                      ) : (
                        "시작일"
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="range"
                      selected={filters.dateRange}
                      onSelect={handleDateRangeChange}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Quick Date Filters */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">빠른 선택</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    const weekend = new Date(today);
                    weekend.setDate(today.getDate() + (6 - today.getDay())); // Next Saturday
                    const sunday = new Date(weekend);
                    sunday.setDate(weekend.getDate() + 1);
                    
                    handleDateRangeChange({ from: weekend, to: sunday });
                  }}
                  className="text-xs"
                  data-testid="button-this-weekend"
                >
                  이번 주말
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    const nextWeek = new Date(today);
                    nextWeek.setDate(today.getDate() + 7);
                    const weekEnd = new Date(nextWeek);
                    weekEnd.setDate(nextWeek.getDate() + 6);
                    
                    handleDateRangeChange({ from: nextWeek, to: weekEnd });
                  }}
                  className="text-xs"
                  data-testid="button-next-week"
                >
                  다음 주
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
                    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 2, 0);
                    
                    handleDateRangeChange({ from: nextMonth, to: monthEnd });
                  }}
                  className="text-xs"
                  data-testid="button-next-month"
                >
                  다음 달
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2 pt-4 border-t">
              <Button
                variant="outline"
                onClick={clearFilters}
                className="flex-1"
                data-testid="button-clear-filters"
              >
                초기화
              </Button>
              <Button
                onClick={onClose}
                className="flex-1 bg-primary hover:bg-primary/90"
                data-testid="button-apply-filters"
              >
                적용
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
