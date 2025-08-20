import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { MoodChips } from "@/components/MoodChips";
import { ArrowLeft, Save, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Mood } from "@/types";

interface UserPreferences {
  moods: Mood[];
  radius: number;
  notifications: boolean;
}

export default function SettingsInterests() {
  const [preferences, setPreferences] = useState<UserPreferences>({
    moods: [],
    radius: 10,
    notifications: true
  });
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  // Load saved preferences
  useEffect(() => {
    const saved = localStorage.getItem('user-preferences');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPreferences({
          moods: parsed.moods || [],
          radius: parsed.radius || 10,
          notifications: parsed.notifications ?? true
        });
      } catch (error) {
        console.error('Failed to load preferences:', error);
      }
    }
  }, []);

  const handleMoodChange = (moods: Mood[]) => {
    setPreferences(prev => ({ ...prev, moods }));
    setHasChanges(true);
  };

  const handleRadiusChange = (radius: number[]) => {
    setPreferences(prev => ({ ...prev, radius: radius[0] }));
    setHasChanges(true);
  };

  const handleNotificationsChange = (notifications: boolean) => {
    setPreferences(prev => ({ ...prev, notifications }));
    setHasChanges(true);
  };

  const handleSave = () => {
    try {
      localStorage.setItem('user-preferences', JSON.stringify({
        ...preferences,
        onboardingCompleted: true
      }));
      setHasChanges(false);
      
      toast({
        title: "설정이 저장되었습니다",
        description: "변경된 설정이 즉시 적용됩니다."
      });
    } catch (error) {
      toast({
        title: "저장 실패",
        description: "설정을 저장하는 중 오류가 발생했습니다.",
        variant: "destructive"
      });
    }
  };

  const handleReset = () => {
    setPreferences({
      moods: [],
      radius: 10,
      notifications: true
    });
    setHasChanges(true);
    
    toast({
      title: "설정이 초기화되었습니다",
      description: "저장 버튼을 눌러 변경사항을 적용하세요."
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
                onClick={handleReset}
                className="flex items-center space-x-2"
                data-testid="button-reset-preferences"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:block">초기화</span>
              </Button>

              <Button
                onClick={handleSave}
                disabled={!hasChanges}
                className="bg-primary hover:bg-primary/90 flex items-center space-x-2"
                data-testid="button-save-preferences"
              >
                <Save className="w-4 h-4" />
                <span>저장</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">관심사 설정</h1>
            <p className="text-gray-600">
              선호하시는 분위기와 설정을 관리하여 더 나은 추천을 받으세요.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Settings */}
            <div className="lg:col-span-2 space-y-6">
              {/* Mood Preferences */}
              <Card>
                <CardHeader>
                  <CardTitle>선호 분위기</CardTitle>
                  <p className="text-sm text-gray-600">
                    관심 있는 분위기를 선택하면 해당 분위기의 이벤트를 우선 추천해드립니다.
                  </p>
                </CardHeader>
                <CardContent>
                  <MoodChips
                    selectedMoods={preferences.moods}
                    onMoodChange={handleMoodChange}
                    className="flex-wrap"
                  />
                  
                  {preferences.moods.length > 0 && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>{preferences.moods.length}개 분위기</strong>를 선택하셨습니다.
                        이 분위기의 이벤트를 우선적으로 추천해드릴게요!
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Search Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>검색 설정</CardTitle>
                  <p className="text-sm text-gray-600">
                    기본 검색 조건을 설정하여 더 편리하게 이벤트를 찾으세요.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Default Radius */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">
                      기본 검색 반경: {preferences.radius}km
                    </Label>
                    <Slider
                      value={[preferences.radius]}
                      onValueChange={handleRadiusChange}
                      max={50}
                      min={1}
                      step={1}
                      className="w-full"
                      data-testid="slider-default-radius"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>1km</span>
                      <span>50km</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notification Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>알림 설정</CardTitle>
                  <p className="text-sm text-gray-600">
                    새로운 이벤트나 추천 소식을 받아보세요.
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium">새 이벤트 알림</Label>
                      <p className="text-sm text-gray-600">
                        선호 분위기에 맞는 새로운 이벤트가 등록되면 알림을 받습니다.
                      </p>
                    </div>
                    <Switch
                      checked={preferences.notifications}
                      onCheckedChange={handleNotificationsChange}
                      data-testid="switch-notifications"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Preview */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">설정 미리보기</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">선호 분위기</div>
                    <div className="text-sm text-gray-600">
                      {preferences.moods.length > 0 
                        ? `${preferences.moods.length}개 선택됨`
                        : "미선택"
                      }
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">검색 반경</div>
                    <div className="text-sm text-gray-600">{preferences.radius}km</div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">알림</div>
                    <div className="text-sm text-gray-600">
                      {preferences.notifications ? "활성화됨" : "비활성화됨"}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tips */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">💡 팁</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-600">
                  <p>
                    • 여러 분위기를 선택하면 더 다양한 이벤트를 추천받을 수 있어요
                  </p>
                  <p>
                    • 검색 반경을 넓히면 더 많은 이벤트를 발견할 수 있지만, 이동 시간이 늘어날 수 있어요
                  </p>
                  <p>
                    • 설정은 언제든지 변경할 수 있으니 부담 갖지 마세요
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Save Notice */}
          {hasChanges && (
            <div className="fixed bottom-6 right-6 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                <div>
                  <p className="text-sm font-medium text-gray-900">변경사항이 있습니다</p>
                  <p className="text-xs text-gray-500">저장 버튼을 눌러 적용하세요</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
