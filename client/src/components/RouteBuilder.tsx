import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { X, GripVertical, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCreateRoute } from "@/hooks/useEvents";
import { useToast } from "@/hooks/use-toast";
import type { Event } from "@/types";

interface RouteBuilderProps {
  selectedEvents: Event[];
  onClose: () => void;
  onEventRemove: (eventId: string) => void;
  onClearAll: () => void;
  className?: string;
}

export function RouteBuilder({
  selectedEvents,
  onClose,
  onEventRemove,
  onClearAll,
  className
}: RouteBuilderProps) {
  const [mode, setMode] = useState<"walk" | "drive">("walk");
  const [title, setTitle] = useState("");
  const { toast } = useToast();
  const createRoute = useCreateRoute();

  const handleCreateRoute = async () => {
    if (selectedEvents.length < 2) {
      toast({
        title: "오류",
        description: "최소 2개 이상의 이벤트를 선택해주세요.",
        variant: "destructive"
      });
      return;
    }

    try {
      const result = await createRoute.mutateAsync({
        eventIds: selectedEvents.map(e => e.id),
        mode,
        title: title || `${selectedEvents[0].title} 외 ${selectedEvents.length - 1}개 장소`
      });

      toast({
        title: "동선이 생성되었습니다!",
        description: "카카오톡으로 공유하거나 캘린더에 추가해보세요."
      });

      // Navigate to itinerary detail or close
      onClose();
      onClearAll();
    } catch (error) {
      toast({
        title: "동선 생성 실패",
        description: "동선을 생성하는 중 오류가 발생했습니다.",
        variant: "destructive"
      });
    }
  };

  if (selectedEvents.length === 0) {
    return null;
  }

  return (
    <Card className={cn("w-80 shadow-2xl border-0", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-lg">동선 만들기</CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-8 w-8 p-0"
          data-testid="button-close-route-builder"
        >
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Title Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            동선 이름 (선택사항)
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="나만의 특별한 하루"
            className="text-sm"
            data-testid="input-route-title"
          />
        </div>

        {/* Selected Events */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              선택된 장소 ({selectedEvents.length})
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="text-xs text-gray-500 hover:text-red-500"
              data-testid="button-clear-all-events"
            >
              전체 제거
            </Button>
          </div>
          
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {selectedEvents.map((event, index) => (
              <div
                key={event.id}
                className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg group"
                data-testid={`route-event-${event.id}`}
              >
                <GripVertical className="w-3 h-3 text-gray-400" />
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {event.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {event.venue}
                  </p>
                </div>
                
                <div className="flex items-center space-x-1">
                  <span className="text-xs text-gray-400 bg-white rounded px-2 py-1">
                    {index + 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEventRemove(event.id)}
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                    data-testid={`button-remove-${event.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transportation Mode */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            이동 방식
          </label>
          <Select value={mode} onValueChange={(value: "walk" | "drive") => setMode(value)}>
            <SelectTrigger data-testid="select-transportation-mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="walk">🚶‍♂️ 도보</SelectItem>
              <SelectItem value="drive">🚗 자동차</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Estimated Info */}
        <div className="bg-blue-50 rounded-lg p-3 space-y-1">
          <p className="text-xs text-blue-700 font-medium">
            예상 정보
          </p>
          <p className="text-xs text-blue-600">
            총 {selectedEvents.length}개 장소 연결
          </p>
          <p className="text-xs text-blue-600">
            이동 방식: {mode === 'walk' ? '도보' : '자동차'}
          </p>
        </div>

        {/* Create Button */}
        <Button
          onClick={handleCreateRoute}
          disabled={createRoute.isPending || selectedEvents.length < 2}
          className="w-full bg-primary hover:bg-primary/90"
          data-testid="button-create-route"
        >
          {createRoute.isPending ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>생성 중...</span>
            </div>
          ) : (
            "동선 생성하기"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
